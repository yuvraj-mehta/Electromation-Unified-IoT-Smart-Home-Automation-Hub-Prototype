/*
   This example code is in the Public Domain (or CC0 licensed, at your option.)

   Unless required by applicable law or agreed to in writing, this
   software is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR
   CONDITIONS OF ANY KIND, either express or implied.
*/

#include <inttypes.h>
#include <stdlib.h>

#include <esp_log.h>

#include <esp_matter.h>
#include <app_priv.h>
#include <common_macros.h>

#include <button_gpio.h>
#include <device.h>
#include <driver/gpio.h>
#include <driver/ledc.h>

using namespace chip::app::Clusters;
using namespace esp_matter;

static const char *TAG = "app_driver";
extern uint16_t fan_endpoint_id;

namespace {

constexpr ledc_mode_t k_pwm_mode = LEDC_LOW_SPEED_MODE;
constexpr ledc_timer_t k_pwm_timer = LEDC_TIMER_0;
constexpr ledc_channel_t k_pwm_channel = LEDC_CHANNEL_0;
constexpr ledc_timer_bit_t k_pwm_resolution = LEDC_TIMER_8_BIT;

typedef struct {
    ledc_mode_t pwm_mode;
    ledc_timer_t pwm_timer;
    ledc_channel_t pwm_channel;
    gpio_num_t pwm_gpio;
    uint32_t max_duty;
    bool active_high;
    bool power_on;
    uint8_t speed_percent;
} app_driver_fan_t;

uint32_t speed_percent_to_pwm_duty(app_driver_fan_t *handle, uint8_t speed_percent)
{
    uint32_t duty = REMAP_TO_RANGE(speed_percent, STANDARD_SPEED_PERCENT, handle->max_duty);
    return handle->active_high ? duty : (handle->max_duty - duty);
}

esp_err_t app_driver_fan_apply_output(app_driver_fan_t *handle)
{
    uint8_t applied_speed = handle->power_on ? handle->speed_percent : 0;
    uint32_t duty = speed_percent_to_pwm_duty(handle, applied_speed);

    esp_err_t err = ledc_set_duty(handle->pwm_mode, handle->pwm_channel, duty);
    if (err != ESP_OK) {
        return err;
    }

    err = ledc_update_duty(handle->pwm_mode, handle->pwm_channel);
    if (err == ESP_OK) {
        ESP_LOGI(TAG, "Fan output updated: power=%s speed=%u%% duty=%" PRIu32 "/%" PRIu32,
                 handle->power_on ? "ON" : "OFF", handle->speed_percent, duty, handle->max_duty);
    }
    return err;
}

esp_err_t app_driver_fan_set_power(app_driver_fan_t *handle, esp_matter_attr_val_t *val)
{
    handle->power_on = val->val.b;
    return app_driver_fan_apply_output(handle);
}

esp_err_t app_driver_fan_set_speed(app_driver_fan_t *handle, esp_matter_attr_val_t *val)
{
    handle->speed_percent = val->val.u8;
    return app_driver_fan_apply_output(handle);
}

void app_driver_button_toggle_cb(void *arg, void *data)
{
    ESP_LOGI(TAG, "Toggle button pressed");
    uint32_t cluster_id = OnOff::Id;
    uint32_t attribute_id = OnOff::Attributes::OnOff::Id;
    attribute_t *attribute = attribute::get(fan_endpoint_id, cluster_id, attribute_id);
    esp_matter_attr_val_t val = esp_matter_invalid(NULL);

    attribute::get_val(attribute, &val);
    val.val.b = !val.val.b;
    attribute::update(fan_endpoint_id, cluster_id, attribute_id, &val);
}

} // namespace

esp_err_t app_driver_attribute_update(app_driver_handle_t driver_handle, uint16_t endpoint_id, uint32_t cluster_id,
                                      uint32_t attribute_id, esp_matter_attr_val_t *val)
{
    esp_err_t err = ESP_OK;

    if (endpoint_id == fan_endpoint_id) {
        app_driver_fan_t *handle = static_cast<app_driver_fan_t *>(driver_handle);

        if (cluster_id == OnOff::Id && attribute_id == OnOff::Attributes::OnOff::Id) {
            err = app_driver_fan_set_power(handle, val);
        } else if (cluster_id == FanControl::Id &&
                   attribute_id == FanControl::Attributes::PercentSetting::Id) {
            err = app_driver_fan_set_speed(handle, val);
        }
    }

    return err;
}

esp_err_t app_driver_fan_set_defaults(uint16_t endpoint_id)
{
    esp_err_t err = ESP_OK;
    void *priv_data = endpoint::get_priv_data(endpoint_id);
    if (!priv_data) {
        return ESP_ERR_INVALID_ARG;
    }

    app_driver_fan_t *handle = static_cast<app_driver_fan_t *>(priv_data);
    esp_matter_attr_val_t val = esp_matter_invalid(NULL);

    /* Get power state first */
    attribute_t *on_off_attribute = attribute::get(endpoint_id, OnOff::Id, OnOff::Attributes::OnOff::Id);
    esp_matter_attr_val_t on_off_val = esp_matter_invalid(NULL);
    if (on_off_attribute) {
        attribute::get_val(on_off_attribute, &on_off_val);
    }

    /* Get speed level */
    attribute_t *speed_attribute = attribute::get(endpoint_id, FanControl::Id, FanControl::Attributes::PercentSetting::Id);
    esp_matter_attr_val_t speed_val = esp_matter_invalid(NULL);
    if (speed_attribute) {
        attribute::get_val(speed_attribute, &speed_val);
    }

    /* 1. Apply power state internally */
    handle->power_on = on_off_val.val.b;
    
    /* 2. Apply speed internally */
    handle->speed_percent = speed_val.val.u8;

    /* 3. Apply to hardware ONLY if power is ON */
    err |= app_driver_fan_apply_output(handle);

    return err;
}

app_driver_handle_t app_driver_fan_init()
{
    app_driver_fan_t *handle = static_cast<app_driver_fan_t *>(calloc(1, sizeof(app_driver_fan_t)));
    if (handle == NULL) {
        ESP_LOGE(TAG, "Failed to allocate fan driver");
        return NULL;
    }

    handle->pwm_mode = k_pwm_mode;
    handle->pwm_timer = k_pwm_timer;
    handle->pwm_channel = k_pwm_channel;
    handle->pwm_gpio = static_cast<gpio_num_t>(CONFIG_FAN_PWM_GPIO);
    handle->max_duty = (1U << k_pwm_resolution) - 1U;
    handle->active_high = CONFIG_FAN_PWM_ACTIVE_HIGH;
    handle->power_on = false; // Default to OFF for safety during boot
    handle->speed_percent = DEFAULT_SPEED_PERCENT;

    ledc_timer_config_t timer_config = {};
    timer_config.speed_mode = handle->pwm_mode;
    timer_config.timer_num = handle->pwm_timer;
    timer_config.duty_resolution = k_pwm_resolution;
    timer_config.freq_hz = CONFIG_FAN_PWM_FREQUENCY_HZ;
    timer_config.clk_cfg = LEDC_AUTO_CLK;

    esp_err_t err = ledc_timer_config(&timer_config);
    if (err != ESP_OK) {
        ESP_LOGE(TAG, "Failed to configure PWM timer: %s", esp_err_to_name(err));
        free(handle);
        return NULL;
    }

    ledc_channel_config_t channel_config = {};
    channel_config.gpio_num = handle->pwm_gpio;
    channel_config.speed_mode = handle->pwm_mode;
    channel_config.channel = handle->pwm_channel;
    channel_config.intr_type = LEDC_INTR_DISABLE;
    channel_config.timer_sel = handle->pwm_timer;
    channel_config.duty = handle->active_high ? 0 : handle->max_duty;
    channel_config.hpoint = 0;

    err = ledc_channel_config(&channel_config);
    if (err != ESP_OK) {
        ESP_LOGE(TAG, "Failed to configure PWM channel: %s", esp_err_to_name(err));
        free(handle);
        return NULL;
    }

    ESP_LOGI(TAG, "Fan PWM ready on GPIO %d at %d Hz", handle->pwm_gpio, CONFIG_FAN_PWM_FREQUENCY_HZ);
    return static_cast<app_driver_handle_t>(handle);
}

app_driver_handle_t app_driver_button_init()
{
    button_handle_t handle = NULL;
    const button_config_t btn_cfg = {0};
    const button_gpio_config_t btn_gpio_cfg = button_driver_get_config();

    if (iot_button_new_gpio_device(&btn_cfg, &btn_gpio_cfg, &handle) != ESP_OK) {
        ESP_LOGE(TAG, "Failed to create button device");
        return NULL;
    }

    iot_button_register_cb(handle, BUTTON_PRESS_DOWN, NULL, app_driver_button_toggle_cb, NULL);
    return static_cast<app_driver_handle_t>(handle);
}
