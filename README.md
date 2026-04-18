# WeChatBi - Offline Mesh Communication System

## Overview
WeChatBi is a specialized Android application designed for communication in environments without internet or cellular connectivity. It leverages a hybrid of Bluetooth Classic, Wi-Fi Direct, and BLE Mesh to create a self-healing, multi-hop communication network.

## Key Features
- **Mesh Routing:** Messages automatically hop between devices to extend range beyond a single point-to-point connection.
- **Hybrid P2P:** Smart switching between Bluetooth and Wi-Fi Direct based on distance and bandwidth requirements.
- **End-to-End Encryption:** All communications are AES-256 encrypted using the Android Keystore system.
- **Offline Storage:** Message history is stored in a secure local Room database.

## Project Structure (Android)
- `/app/src/main/java/com/wechatbi/app/network`: Contains the `MeshRouter` and transport layers for Bluetooth and Wi-Fi Direct.
- `/app/src/main/java/com/wechatbi/app/data`: Contains Room database entities, DAOs, and AES encryption utilities.
- `/app/src/main/java/com/wechatbi/app/ui`: MVVM-based UI components.
- `AndroidManifest.xml`: Configured with all necessary permissions for nearby device discovery and communication.

## How to Run
1. Open the project folder in **Android Studio (Hedgehog or newer)**.
2. Ensure you have two or more Android devices (API Level 26+).
3. Grant permissions for Bluetooth, Location, and Nearby Devices on first launch.
4. Use the **Discovery** screen to find neighbors.
5. Send messages; they will automatically relay through any intermediate "WeChatBi" nodes to reach distant peers.

## Simulation / Web Dashboard
The web preview in this IDE provides a **Real-time Mesh Visualizer** that demonstrates how the multi-hop routing logic works. You can trigger a broadcast and watch the packet propagate across simulated nodes.

## Admin & Support
- **Admin:** Gilbert Ndayishimiye
- **Tel:** [+257 68 519 434](tel:+25768519434)
- **WhatsApp:** [+257 65 702 755](https://wa.me/25765702755)
- **Email:** [gilbertgnbndayi@gmail.com](mailto:gilbertgnbndayi@gmail.com)

---
*Note: This is a production-quality architecture designed for scalability and security in offline scenarios.*
