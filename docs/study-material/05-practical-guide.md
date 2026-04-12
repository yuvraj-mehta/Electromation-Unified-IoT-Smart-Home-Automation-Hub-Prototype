# 05: Practical Guide — Debugging & Extending

This guide provides actionable tips for working with Matter in the Electromation ecosystem.

## 1. How to Debug a Device
If a device isn't responding or showing up correctly:
1. **Check the Server Logs**: Look for `[Matter]` tags. We log every discovery attempt and every attribute update.
2. **Inspect the DB**: Open the SQLite database and check the `devices` and `device_features` tables. 
    - Is the `matter_node_id` correct?
    - Does the feature have the right `endpoint_id`?
3. **Use the "Discovery Retry" Loop**: If a device is partially missing features, it might be an ESP32 timing issue. You can increase the retry count in `matterController.js` (look for `for (let i = 0; i < 10; i++)`).

## 2. Adding a New Cluster (e.g., Temperature Sensor)
To support a new Matter cluster:
1. **Identify the Cluster**: Find its ID in the Matter Spec (e.g., `TemperatureMeasurement` is `0x402`).
2. **Load the Module**: Update `loadMatterModules()` in `matterController.js` to include the cluster.
3. **Add a Listener**: In `listenToStateChange()`, add a listener for the new attribute (e.g., `MeasuredValue`).
4. **Sync state**: Update `syncInitialState()` to fetch the value on startup.
5. **Update DB/Templates**: Ensure the backend's `deviceFeatureTemplates.js` knows about this type so it can provision the device correctly during pairing.

## 3. Dealing with "Ghost Features"
If a device shows a control it doesn't have (e.g., a "Color" picker on a white-only light):
- Matter devices often report **supported features** inside a cluster. 
- In `matterController.js`, check `color.supportedFeatures`. We use this to decide whether to listen for Hue/Saturation vs. Color Temperature.

## 4. Resetting the Stack
If the Matter data becomes corrupted:
1. Stop the server.
2. Delete the contents of `./data/matter/`. 
3. **Caution**: This will require you to re-pair ALL devices.

---

### Ready for More?
You've completed the base Matter Protocol course for Electromation. Now, explore advanced networking and administration.

**Next Steps**: [06: Thread vs. Wi-Fi](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/06-thread-vs-wifi.md)

---

### 📚 Further Reading & Citations
- **Debugging Reference**: [Nordic Semiconductor: Matter Testing and Debugging](https://docs.nordicsemi.com/bundle/nrf-connect-sdk-doc/page/nrf/ug_matter_testing.html)
- **Developer Guide**: [Espressif: Matter Device Development](https://docs.espressif.com/projects/esp-matter/en/latest/esp32/developing.html)
- **Troubleshooting**: [Silicon Labs: Matter Support & Community](https://community.silabs.com/s/topic/0TO8Y000000W4f0WAC/matter)
- **Log Analysis**: [Project CHIP: Common Error Codes & Meanings](https://github.com/project-chip/connectedhomeip/blob/master/docs/guides/error_codes.md)
