package com.wechatbi.app.network

import android.content.Context
import android.net.wifi.p2p.WifiP2pDevice
import android.net.wifi.p2p.WifiP2pManager
import android.os.Looper
import android.util.Log
import com.wechatbi.app.data.MessageEntity
import com.wechatbi.app.data.PeerEntity
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ObjectOutputStream
import java.net.Socket
import java.util.concurrent.ConcurrentHashMap

class WiFiDirectMeshTransport(
    private val context: Context,
    private val meshRouter: MeshRouter
) : MeshTransport {

    private val TAG = "WiFiDirectTransport"
    private val manager: WifiP2pManager? = context.getSystemService(Context.WIFI_P2P_SERVICE) as? WifiP2pManager
    private val channel: WifiP2pManager.Channel? = manager?.initialize(context, Looper.getMainLooper(), null)
    private val activeSockets = ConcurrentHashMap<String, SocketSession>()

    private var onPeerDiscovered: ((List<PeerEntity>) -> Unit)? = null

    fun startDiscovery(callback: (List<PeerEntity>) -> Unit) {
        onPeerDiscovered = callback
        manager?.discoverPeers(channel, object : WifiP2pManager.ActionListener {
            override fun onSuccess() {
                Log.d(TAG, "WiFi Direct discovery started")
                requestPeers()
            }
            override fun onFailure(reason: Int) {
                Log.e(TAG, "WiFi Direct discovery failed: $reason")
            }
        })
    }

    private fun requestPeers() {
        manager?.requestPeers(channel) { peerList ->
            val peers = peerList.deviceList.map { device ->
                PeerEntity(
                    deviceId = device.deviceAddress,
                    deviceName = device.deviceName,
                    lastSeen = System.currentTimeMillis(),
                    connectionType = "WIFI_DIRECT",
                    signalStrength = 0, // Signal strength not easily accessible for P2P
                    isConnected = activeSockets.containsKey(device.deviceAddress)
                )
            }
            onPeerDiscovered?.invoke(peers)
        }
    }

    fun stopDiscovery() {
        manager?.stopPeerDiscovery(channel, null)
    }

    override suspend fun broadcast(message: MessageEntity, excludePeerId: String?) {
        withContext(Dispatchers.IO) {
            activeSockets.forEach { (peerId, session) ->
                if (peerId != excludePeerId) {
                    session.sendMessage(message)
                }
            }
        }
    }

    inner class SocketSession(private val socket: Socket) {
        private val outputStream = ObjectOutputStream(socket.getOutputStream())

        fun sendMessage(message: MessageEntity) {
            try {
                outputStream.writeObject(message)
                outputStream.flush()
            } catch (e: Exception) {
                Log.e(TAG, "Socket write error")
            }
        }
    }
}
