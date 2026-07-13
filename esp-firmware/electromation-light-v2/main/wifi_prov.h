#pragma once

#include <esp_err.h>

#ifdef __cplusplus
extern "C" {
#endif

/**
 * @brief Start Wi-Fi and Wi-Fi provisioning.
 * 
 * If the device is already provisioned, it connects to Wi-Fi.
 * Otherwise, it starts the BLE provisioning service ("PROV_LIGHT") and waits.
 * This function blocks until Wi-Fi is connected and an IP is acquired.
 */
esp_err_t app_wifi_prov_start(void);

#ifdef __cplusplus
}
#endif
