# 09: Firmware Architecture — Inside the Node

While the Hub (Node.js) acts as the **Controller**, the ESP32 acts as the **Node** (the device). To understand the firmware, you must understand the **ESP-Matter Node Tree**.

## 1. The Node Tree (In `app_main.cpp`)
When the ESP32 boots, it constructs its internal identity using a tree of objects:

- **`node::create(...)`**: The root of the tree.
- **`endpoint::create(...)`**: A logical device on the node (e.g., Fan Endpoint).
- **`cluster::create(...)`**: Adding capabilities (OnOff, LevelControl) to the endpoint.
- **`attribute::create(...)`**: Adding specific data points to the clusters.

## 2. The Bridge: `app_attribute_update_cb`
This is the most important function in the firmware. It's a **callback** that Matter triggers whenever the Hub sends a command.

```cpp
static esp_err_t app_attribute_update_cb(attribute::callback_type_t type, uint16_t endpoint_id,
                                          uint32_t cluster_id, uint32_t attribute_id,
                                          esp_matter_attr_val_t *val, void *priv_data) {
    if (type == PRE_UPDATE) {
        // 1. Matter says: "Update Attribute X to Value Y"
        // 2. We pass this to app_driver.cpp
        app_driver_attribute_update(priv_data, endpoint_id, cluster_id, attribute_id, val);
    }
    return ESP_OK;
}
```

## 3. The Driver: `app_driver.cpp`
This is where the high-level Matter command meets the low-level hardware.
- **LEDC Driver**: Used for PWM (Pulse Width Modulation).
- **REMAP Macro**: Matter uses **0-254** for levels, but the ESP32 LEDC driver uses a **configured duty cycle (e.g., 0-100 or 0-255)**.
- **Task Management**: Simple drivers update the PWM duty cycle immediately. More complex drivers (like for sensors) might spawn a separate FreeRTOS task.

## 4. Operational Credentials & NVS
Matter stores its pairing data (Fabrics, Case keys) in the ESP32's **NVS (Non-Volatile Storage)** partition.
- **Factory Reset**: If you hold the BOOT button, the firmware calls `nvs_flash_erase()`, which clears all Matter data and puts the device back into pairing mode.

---

### Key Takeaway for Developers:
The firmware is **Decoupled**. 
- `app_main.cpp` **ONLY** cares about the Matter Protocol.
- `app_driver.cpp` **ONLY** cares about GPIOs and PWM.
- The `app_attribute_update_cb` is the **only bridge** between them.

**Next Step**: Read the **[Further Reading & Citations](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/01-matter-fundamentals.md#further-reading--citations)** or go back to the **[Main README](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/README.md)**.
