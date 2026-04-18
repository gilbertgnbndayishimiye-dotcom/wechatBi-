package com.wechatbi.app.network

import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothSocket
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.util.Log
import com.wechatbi.app.data.MessageEntity
import com.wechatbi.app.data.PeerEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ObjectInputStream
import java.io.ObjectOutputStream
import java.util.*
import java.util.concurrent.ConcurrentHashMap

class BluetoothMeshTransport(
    private val context: Context,
    private val meshRouter: MeshRouter
) : MeshTransport {

    private val TAG = "BluetoothTransport"
    private val MY_UUID = UUID.fromString("fa87c0d0-afac-11de-8a39-0800200c9a66") 
    private val activeConnections = ConcurrentHashMap<String, BluetoothSession>()
    private val bluetoothAdapter: BluetoothAdapter? = BluetoothAdapter.getDefaultAdapter()

    private var onPeerDiscovered: ((List<PeerEntity>) -> Unit)? = null
    private val discoveredPeers = mutableListOf<PeerEntity>()

    private val receiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) {
            when(intent.action) {
                BluetoothDevice.ACTION_FOUND -> {
                    val device: BluetoothDevice? = intent.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE)
                    val rssi: Int = intent.getShortExtra(BluetoothDevice.EXTRA_RSSI, Short.MIN_VALUE).toInt()
                    device?.let {
                        val peer = PeerEntity(
                            deviceId = it.address,
                            deviceName = it.name ?: "Unknown",
                            lastSeen = System.currentTimeMillis(),
                            connectionType = "BLUETOOTH",
                            signalStrength = rssi,
                            isConnected = activeConnections.containsKey(it.address)
                        )
                        updatePeers(peer)
                    }
                }
            }
        }
    }

    fun startScanning(callback: (List<PeerEntity>) -> Unit) {
        onPeerDiscovered = callback
        val filter = IntentFilter(BluetoothDevice.ACTION_FOUND)
        context.registerReceiver(receiver, filter)
        bluetoothAdapter?.startDiscovery()
        Log.d(TAG, "Bluetooth scanning started")
    }

    fun stopScanning() {
        try {
            context.unregisterReceiver(receiver)
        } catch (e: Exception) {}
        bluetoothAdapter?.cancelDiscovery()
        Log.d(TAG, "Bluetooth scanning stopped")
    }

    private fun updatePeers(peer: PeerEntity) {
        val index = discoveredPeers.indexOfFirst { it.deviceId == peer.deviceId }
        if (index != -1) {
            discoveredPeers[index] = peer
        } else {
            discoveredPeers.add(peer)
        }
        onPeerDiscovered?.invoke(discoveredPeers)
    }

    override suspend fun broadcast(message: MessageEntity, excludePeerId: String?) {
        withContext(Dispatchers.IO) {
            activeConnections.forEach { (peerId, session) ->
                if (peerId != excludePeerId) {
                    session.sendMessage(message)
                }
            }
        }
    }

    inner class BluetoothSession(private val socket: BluetoothSocket) {
        private val outputStream = ObjectOutputStream(socket.outputStream)
        private val inputStream = ObjectInputStream(socket.inputStream)

        fun sendMessage(message: MessageEntity) {
            try {
                outputStream.writeObject(message)
                outputStream.flush()
            } catch (e: Exception) {
                Log.e(TAG, "Failed to send message to ${socket.remoteDevice.address}")
            }
        }

        fun startListening() {
            // ... Logic to read object and call meshRouter.onMessageReceived
        }
    }
}
