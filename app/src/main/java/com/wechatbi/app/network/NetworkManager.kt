package com.wechatbi.app.network

import android.content.Context
import android.util.Log
import com.wechatbi.app.data.MessageEntity
import com.wechatbi.app.data.PeerEntity
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Unified Unified Manager for all offline communications.
 * Orchestrates discovery and transport layers.
 */
class NetworkManager(
    private val context: Context,
    private val meshRouter: MeshRouter
) {
    private val TAG = "NetworkManager"
    private val scope = CoroutineScope(Dispatchers.IO)

    // Observable states for UI
    private val _activePeers = MutableStateFlow<List<PeerEntity>>(emptyList())
    val activePeers = _activePeers.asStateFlow()

    private val _isScanning = MutableStateFlow(false)
    val isScanning = _isScanning.asStateFlow()

    private var discoveryJob: Job? = null
    private val ACTIVE_DISCOVERY_INTERVAL = 30_000L // 30s
    private val IDLE_DISCOVERY_INTERVAL = 120_000L // 2 mins
    private var isPowerSavingMode = false

    // Transport instances
    private val bluetoothTransport = BluetoothMeshTransport(context, meshRouter)
    private val wifiDirectTransport = WiFiDirectMeshTransport(context, meshRouter)

    init {
        meshRouter.registerTransport(bluetoothTransport)
        meshRouter.registerTransport(wifiDirectTransport)
    }

    /**
     * Start adaptive discovery to optimize battery usage
     */
    fun startDiscovery() {
        if (discoveryJob?.isActive == true) return
        _isScanning.value = true
        
        discoveryJob = scope.launch {
            while (isActive) {
                Log.d(TAG, "Starting adaptive mesh discovery cycle")
                
                // Active discovery phase
                bluetoothTransport.startScanning { peers -> updatePeerList(peers) }
                wifiDirectTransport.startDiscovery { peers -> updatePeerList(peers) }
                
                delay(15_000) // Scan for 15 seconds
                
                // Pause phase to save battery
                bluetoothTransport.stopScanning()
                wifiDirectTransport.stopDiscovery()
                
                val nextDelay = if (isPowerSavingMode) IDLE_DISCOVERY_INTERVAL else ACTIVE_DISCOVERY_INTERVAL
                Log.d(TAG, "Discovery sleep for ${nextDelay/1000}s")
                delay(nextDelay)
            }
        }
    }

    fun setPowerSavingMode(enabled: Boolean) {
        isPowerSavingMode = enabled
        Log.i(TAG, "Power saving mode: $enabled")
    }

    /**
     * Stop discovery and clean up
     */
    fun stopDiscovery() {
        Log.i(TAG, "Stopping all network discovery")
        _isScanning.value = false
        discoveryJob?.cancel()
        bluetoothTransport.stopScanning()
        wifiDirectTransport.stopDiscovery()
    }

    /**
     * High-level send method. The router decides where to broadcast.
     */
    fun sendMessage(message: MessageEntity) {
        scope.launch {
            meshRouter.sendMessage(message)
        }
    }

    private fun updatePeerList(newPeers: List<PeerEntity>) {
        val now = System.currentTimeMillis()
        val current = _activePeers.value.toMutableList()
        
        newPeers.forEach { newPeer ->
            val index = current.indexOfFirst { it.deviceId == newPeer.deviceId }
            
            // Calculate stability score
            // Factors: Signal strength (if available), duration since last seen, connection type
            val connectionBonus = if (newPeer.connectionType == "WIFI_DIRECT") 20 else 0
            val rssiFactor = Math.min(100, Math.max(0, 100 + newPeer.signalStrength))
            val newScore = (rssiFactor * 0.7 + connectionBonus).toInt()

            val updatedPeer = if (index != -1) {
                val oldPeer = current[index]
                // Smooth the score to avoid jitter
                val smoothedScore = (oldPeer.stabilityScore * 0.8 + newScore * 0.2).toInt()
                newPeer.copy(stabilityScore = smoothedScore)
            } else {
                newPeer.copy(stabilityScore = newScore)
            }

            if (index != -1) {
                current[index] = updatedPeer
            } else {
                current.add(updatedPeer)
            }
        }
        
        // Remove stale peers (not seen for > 5 mins)
        current.removeAll { now - it.lastSeen > 5 * 60 * 1000 }
        
        // Sort by stability score for routing priority (highest first)
        current.sortByDescending { it.stabilityScore }
        
        _activePeers.value = current
    }
}
