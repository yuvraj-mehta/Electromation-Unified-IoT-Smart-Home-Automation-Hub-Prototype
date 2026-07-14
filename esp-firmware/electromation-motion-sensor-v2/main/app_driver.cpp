/*
   This example code is in the Public Domain (or CC0 licensed, at your option.)

   Unless required by applicable law or agreed to in writing, this
   software is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR
   CONDITIONS OF ANY KIND, either express or implied.
*/

#include <esp_log.h>

#include <esp_matter.h>
#include <app_priv.h>

#include <device.h>
#include <driver/gpio.h>
#include <button_gpio.h>

using namespace chip::app::Clusters;
using namespace esp_matter;

static const char *TAG = "app_driver";
extern uint16_t motion_endpoint_id;

// We use a simulated state since the button toggles between Occupied and Unoccupied
static bool s_is_occupied = false;

static void app_driver_motion_toggle(void *arg, void *data)
{
    ESP_LOGI(TAG, "Hardware PIR Triggered! Toggling Occupancy state!");
    s_is_occupied = !s_is_occupied;

    // Report real-time state change across Matter fabric
    esp_matter_attr_val_t val = esp_matter_bitmap8(s_is_occupied ? 1 : 0);

    attribute::update(motion_endpoint_id, OccupancySensing::Id, OccupancySensing::Attributes::Occupancy::Id, &val);
}

esp_err_t app_driver_attribute_update(app_driver_handle_t driver_handle, uint16_t endpoint_id, uint32_t cluster_id,
                                      uint32_t attribute_id, esp_matter_attr_val_t *val)
{
    // A physical sensor natively outputs data, meaning it's primarily Read-Only across the fabric.
    // If the hub somehow forces an Occupancy state write, update local tracker.
    if (endpoint_id == motion_endpoint_id && cluster_id == OccupancySensing::Id)
    {
        if (attribute_id == OccupancySensing::Attributes::Occupancy::Id)
        {
            s_is_occupied = (val->val.u8 == 1);
            ESP_LOGI(TAG, "Occupancy state updated externally across fabric: %d", s_is_occupied);
        }
    }
    return ESP_OK;
}

esp_err_t app_driver_motion_set_defaults(uint16_t endpoint_id)
{
    /* Sync local driver tracking with initial Matter node structural defaults */
    attribute_t *occ_attr = attribute::get(endpoint_id, OccupancySensing::Id, OccupancySensing::Attributes::Occupancy::Id);
    esp_matter_attr_val_t occ_val = esp_matter_invalid(NULL);
    attribute::get_val(occ_attr, &occ_val);

    s_is_occupied = (occ_val.val.u8 == 1);
    return ESP_OK;
}

app_driver_handle_t app_driver_motion_init()
{
    /* Initialize simulated motion using the physical devkit button */
    button_handle_t handle = NULL;
    const button_config_t btn_cfg = {0};
    const button_gpio_config_t btn_gpio_cfg = button_driver_get_config();

    if (iot_button_new_gpio_device(&btn_cfg, &btn_gpio_cfg, &handle) != ESP_OK)
    {
        ESP_LOGE(TAG, "Failed to create PIR sensor simulation button device");
        return NULL;
    }

    // Bind short press to toggle Occupancy payload
    iot_button_register_cb(handle, BUTTON_SINGLE_CLICK, NULL, app_driver_motion_toggle, NULL);

    return (app_driver_handle_t)handle;
}

app_driver_handle_t app_driver_button_init()
{
    /* Reused for Factory Reset hooks initialized by `app_reset_button_register` */
    button_handle_t handle = NULL;
    // We disable the secondary factory reset button mapping for this custom sensor to avoid double-firing.

    // We mock the return to let the framework compile cleanly while hijacking the real button logic for sensors above.
    return (app_driver_handle_t)handle;
}
