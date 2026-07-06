/*
   This example code is in the Public Domain (or CC0 licensed, at your option.)

   Unless required by applicable law or agreed to in writing, this
   software is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR
   CONDITIONS OF ANY KIND, either express or implied.
*/

#include <esp_log.h>

#include <esp_matter.h>
#include <app_priv.h>
#include <app/clusters/on-off-server/on-off-server.h>

#include <device.h>
#include <driver/gpio.h>
#include <led_driver.h>
#include <button_gpio.h>

using namespace chip::app::Clusters;
using namespace esp_matter;

static const char *TAG = "app_driver";
extern uint16_t light_endpoint_id;

static esp_err_t app_driver_light_set_power(led_driver_handle_t handle, esp_matter_attr_val_t *val)
{
    return led_driver_set_power(handle, val->val.b);
}

static esp_err_t app_driver_light_set_brightness(led_driver_handle_t handle, esp_matter_attr_val_t *val)
{
    // Remap Matter 0-254 to driver 0-100
    int brightness = (val->val.u8 * STANDARD_BRIGHTNESS) / MATTER_BRIGHTNESS;
    return led_driver_set_brightness(handle, brightness);
}

esp_err_t app_driver_attribute_update(app_driver_handle_t driver_handle, uint16_t endpoint_id, uint32_t cluster_id,
                                      uint32_t attribute_id, esp_matter_attr_val_t *val)
{
    esp_err_t err = ESP_OK;
    if (endpoint_id == light_endpoint_id)
    {
        led_driver_handle_t handle = (led_driver_handle_t)driver_handle;
        if (cluster_id == OnOff::Id)
        {
            if (attribute_id == OnOff::Attributes::OnOff::Id)
            {
                err = app_driver_light_set_power(handle, val);
            }
        }
        else if (cluster_id == LevelControl::Id)
        {
            if (attribute_id == LevelControl::Attributes::CurrentLevel::Id)
            {
                /* Check Power state before applying brightness to hardware */
                attribute_t *on_off_attr = attribute::get(endpoint_id, OnOff::Id, OnOff::Attributes::OnOff::Id);
                esp_matter_attr_val_t on_off_val = esp_matter_invalid(NULL);
                attribute::get_val(on_off_attr, &on_off_val);

                if (on_off_val.val.b) {
                    err = app_driver_light_set_brightness(handle, val);
                } else {
                    ESP_LOGI(TAG, "Bulb is OFF. Level cached in Matter but hardware not updated.");
                }
            }
        }
    }
    return err;
}

esp_err_t app_driver_light_set_defaults(uint16_t endpoint_id)
{
    esp_err_t err = ESP_OK;
    void *priv_data = endpoint::get_priv_data(endpoint_id);
    led_driver_handle_t handle = (led_driver_handle_t)priv_data;
    esp_matter_attr_val_t val = esp_matter_invalid(NULL);

    /* Get power state first */
    attribute_t *on_off_attribute = attribute::get(endpoint_id, OnOff::Id, OnOff::Attributes::OnOff::Id);
    esp_matter_attr_val_t on_off_val = esp_matter_invalid(NULL);
    attribute::get_val(on_off_attribute, &on_off_val);

    /* Get brightness level */
    attribute_t *level_attribute = attribute::get(endpoint_id, LevelControl::Id, LevelControl::Attributes::CurrentLevel::Id);
    esp_matter_attr_val_t level_val = esp_matter_invalid(NULL);
    attribute::get_val(level_attribute, &level_val);

    /* 1. Apply power state to hardware */
    err |= app_driver_light_set_power(handle, &on_off_val);

    /* 2. Apply brightness to hardware ONLY if power is ON */
    if (on_off_val.val.b) {
        err |= app_driver_light_set_brightness(handle, &level_val);
    }

    /* Report current state to fabric so server gets fresh values on reconnect */
    esp_matter::attribute::report(endpoint_id, chip::app::Clusters::OnOff::Id,
                                  chip::app::Clusters::OnOff::Attributes::OnOff::Id, &on_off_val);
    esp_matter::attribute::report(endpoint_id, chip::app::Clusters::LevelControl::Id,
                                  chip::app::Clusters::LevelControl::Attributes::CurrentLevel::Id, &level_val);

    return err;
}

app_driver_handle_t app_driver_light_init()
{
    /* Initialize led */
    led_driver_config_t config = led_driver_get_config();
#if CONFIG_IDF_TARGET_ESP32
    /* Override the default ESP32 devkit LED mapping for this project. */
    config.gpio = GPIO_NUM_2;
#endif
    led_driver_handle_t handle = led_driver_init(&config);
    return (app_driver_handle_t)handle;
}

app_driver_handle_t app_driver_button_init()
{
    /* Initialize button */
    button_handle_t handle = NULL;
    const button_config_t btn_cfg = {0};
    const button_gpio_config_t btn_gpio_cfg = button_driver_get_config();

    if (iot_button_new_gpio_device(&btn_cfg, &btn_gpio_cfg, &handle) != ESP_OK)
    {
        ESP_LOGE(TAG, "Failed to create button device");
        return NULL;
    }

    return (app_driver_handle_t)handle;
}
