# Design: Frontend Performance Optimizations

This document explains the techniques used in the Electromation Dashboard to keep the UI "buttery smooth" while interacting with Matter devices over a network.

## 📉 Slider Debouncing (50ms Pulse-Check)

When a user drags a brightness or color slider, the browser fires dozens of "move" events every second. If each displacement triggered a network request, the Hub and the Matter controller would become congested, leading to lag and potential "out of sync" errors.

To solve this, we implemented a **50ms Debounced Dispatch**:

-   **Local State (`localValue`)**: While dragging, the visual position of the slider updates instantly on the screen through a React state variable. No network latency is introduced.
-   **Throttled API Calls**: A `setTimeout` (cleared and reset on every movement) ensures that the `setFeatureValue` action is only dispatched once the user slows down or stops for 50ms.
-   **Final Lock-In**: When the user releases the slider, the final value is sent immediately to the Hub, ensuring the device is always in sync with where the user's finger actually lands.

## ⌛ The 6-Second Probing Sync

During commissioning, the Dashboard enters a **Probing** state. 

-   **Synchronization**: This 6-second timeout matches the Hub's 5-second cluster discovery loop (plus a 1-second margin).
-   **Visual Assurance**: By staying in the "Probing" state, we ensure that when the user is finally redirected to the device's control page, the backend has already correctly identified and categorized all the device's features.

## 🔄 Optimistic UI & WebSockets

When an update is received via WebSockets (e.g., from a physical button press on the ESP32), the Dashboard waits until the user is **NOT dragging** to update the local slider position. This prevents the slider from "jumping" out of the user's hand while they are trying to set a value.
