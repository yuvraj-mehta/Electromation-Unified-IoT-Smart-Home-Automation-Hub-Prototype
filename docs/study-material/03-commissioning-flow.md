# 03: Commissioning Flow — Adding Devices

"Commissioning" is the Matter term for **Pairing**. It is a multi-step security handshake that ensures only authorized users can control a device.

## 1. The 11-Digit Pairing Code
Devices often provide an **11-digit manual code** (or a QR code). 
- *Electromation implementation*: We take this code in the `commissionDevice(pairingCode)` function.
- The Hub decodes this to find the **Discriminator** (used to find the device on the network) and the **Passcode** (used for security).

## 2. Discovery Methods
Matter devices can be discovered via:
- **Bluetooth (BLE)**: Used for initial setup. Most ESP32-based hardware starts in BLE mode.
- **DNS-SD (IP)**: Used if the device is already on the Wi-Fi network but not yet commissioned to this specific Hub.

**Electromation Strategy**: The Hub first tries to pair over **BLE**. If that fails (e.g., the server laptop doesn't have Bluetooth enabled or the device is out of range), it automatically falls back to **IP-based discovery**.

## 3. The Security Handshake (PASE)
Once discovered, the Hub and Device perform **PASE** (Password Authenticated Session Establishment).
1. The Hub sends a random challenge.
2. The Device proves it knows the Passcode (from the pairing code).
3. Encryption keys are exchanged.

## 4. The Certificate Exchange
The Hub assigns a unique **Operational Node ID** and gives the device a certificate. From this point on, the device is part of the "Electromation Fabric" and no longer needs the 11-digit code to talk to the Hub.

## 5. Probing (The Electromation "Secret Sauce")
After pairing, the Hub doesn't immediately know what the device is. It performs a **"Wait and Probe"** loop:
- It connects to the Node.
- It scans all endpoints.
- It **skips Endpoint 0** (diagnostics).
- It looks for functional clusters (like `OnOff`).
- **Discovery Delay**: We wait 5 seconds because some hardware takes time to "boot up" its list of application clusters after a fresh pairing.

---

### Key Takeaway for Developers:
The commissioning flow is the most fragile part of the system. If it fails, check:
1. Is the device in pairing mode? (Usually a blinking LED).
2. Is the 11-digit code exactly correct?
3. Is your Hub's Bluetooth or network accessible?

**Next Steps**: [04: Device Mapping](file:///Users/yuvrajmehta/Desktop/home-automation-matter/docs/study-material/04-device-mapping.md)

---

### 📚 Further Reading & Citations
- **Vendor Guide**: [Espressif: Commissioning a Matter Device](https://docs.espressif.com/projects/esp-matter/en/latest/esp32/developing.html#commissioning-a-device)
- **Security Concept**: [CSA: Matter Security](https://csa-iot.org/resources/matter-security/)
- **Technical Explainer**: [Google Home: PASE & CASE Principles](https://developers.home.google.com/matter/guide/security)
- **Official Specification**: [Matter Commissioning Sequence](https://github.com/project-chip/connectedhomeip/blob/master/docs/concepts/commissioning.md)
