/*
   This example code is in the Public Domain (or CC0 licensed, at your option.)

   Unless required by applicable law or agreed to in writing, this
   software is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR
   CONDITIONS OF ANY KIND, either express or implied.
*/

#pragma once

#include <esp_err.h>
#include <esp_matter.h>

#if CHIP_DEVICE_CONFIG_ENABLE_THREAD
#include "esp_openthread_types.h"
#endif

/** Internal speed range used by the PWM driver */
#define STANDARD_SPEED_PERCENT 100

/** Matter level-control range */
#define MATTER_SPEED_LEVEL 254

/** Default attribute values used during initialization */
#define DEFAULT_POWER false
#define DEFAULT_SPEED_PERCENT 50
#define DEFAULT_SPEED_LEVEL ((DEFAULT_SPEED_PERCENT * MATTER_SPEED_LEVEL) / STANDARD_SPEED_PERCENT)

typedef void *app_driver_handle_t;

/** Initialize the fan PWM driver. */
app_driver_handle_t app_driver_fan_init();

/** Initialize the board button driver. */
app_driver_handle_t app_driver_button_init();

/** Apply Matter attribute updates to the hardware driver. */
esp_err_t app_driver_attribute_update(app_driver_handle_t driver_handle, uint16_t endpoint_id, uint32_t cluster_id,
                                      uint32_t attribute_id, esp_matter_attr_val_t *val);

/** Apply the persisted Matter defaults to the fan driver after boot. */
esp_err_t app_driver_fan_set_defaults(uint16_t endpoint_id);

#if CHIP_DEVICE_CONFIG_ENABLE_THREAD
#define ESP_OPENTHREAD_DEFAULT_RADIO_CONFIG()                                           \
    {                                                                                   \
        .radio_mode = RADIO_MODE_NATIVE,                                                \
    }

#define ESP_OPENTHREAD_DEFAULT_HOST_CONFIG()                                            \
    {                                                                                   \
        .host_connection_mode = HOST_CONNECTION_MODE_NONE,                              \
    }

#define ESP_OPENTHREAD_DEFAULT_PORT_CONFIG()                                            \
    {                                                                                   \
        .storage_partition_name = "nvs", .netif_queue_size = 10, .task_queue_size = 10, \
    }
#endif
