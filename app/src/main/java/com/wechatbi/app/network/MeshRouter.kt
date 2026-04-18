package com.wechatbi.app.network

import android.util.Log
import com.wechatbi.app.data.MessageEntity
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import java.util.concurrent.ConcurrentHashMap

/**
 * The MeshRouter is responsible for multi-hop message forwarding.
 * Improved with cache expiration and congestion control.
 */
class MeshRouter {
    private val TAG = "MeshRouter"
    
    // To prevent duplicate message processing and memory leaks
    // Key: MessageID, Value: Timestamp of arrival
    private val processedMessages = ConcurrentHashMap<String, Long>()
    private val CACHE_EXPIRATION_MS = 10 * 60 * 1000 // 10 minutes cache
    
    // Rate limiting for congestion control
    private val MAX_PACKETS_PER_SEC = 20
    private var lastPacketTime = 0L
    private var packetsInLastSec = 0
    
    // Notify UI or local storage about new messages
    private val _incomingMessages = MutableSharedFlow<MessageEntity>()
    val incomingMessages = _incomingMessages.asSharedFlow()

    // Real-time flow for transient PTT data
    private val _incomingRadioData = MutableSharedFlow<MessageEntity>()
    val incomingRadioData = _incomingRadioData.asSharedFlow()

    private val transports = mutableListOf<MeshTransport>()

    fun registerTransport(transport: MeshTransport) {
        transports.add(transport)
    }

    /**
     * Entry point for a message received from any direct peer.
     */
    suspend fun onMessageReceived(message: MessageEntity, fromPeerId: String) {
        // 1. DUPLICATE CHECK & EXPIRATION
        val now = System.currentTimeMillis()
        if (processedMessages.containsKey(message.messageId)) {
            Log.d(TAG, "Duplicate message ${message.messageId} ignored.")
            return
        }
        
        // Periodic cleanup (approximate every 100 messages)
        if (processedMessages.size > 500) {
            val iterator = processedMessages.entries.iterator()
            while (iterator.hasNext()) {
                if (now - iterator.next().value > CACHE_EXPIRATION_MS) {
                    iterator.remove()
                }
            }
        }

        // 2. CONGESTION CONTROL
        if (now - lastPacketTime < 1000) {
            packetsInLastSec++
            if (packetsInLastSec > MAX_PACKETS_PER_SEC) {
                if (message.messageType == "RADIO") {
                    Log.w(TAG, "Congestion: Dropping transient radio packet")
                    return // Drop low priority radio chunks during high load
                }
            }
        } else {
            lastPacketTime = now
            packetsInLastSec = 1
        }

        // 3. TTL CHECK
        if (message.hopCount <= 0) {
            Log.d(TAG, "Message ${message.messageId} TTL expired.")
            return
        }

        processedMessages[message.messageId] = now
        Log.i(TAG, "Authenticated unique message: ${message.messageId}")

        // 4. DISPATCH
        if (message.messageType != "RADIO") {
            _incomingMessages.emit(message)
        } else {
            _incomingRadioData.emit(message)
        }

        // 5. STABLE FORWARDING
        val forwardedMessage = message.copy(
            hopCount = message.hopCount - 1,
            timestamp = now
        )

        // Broadcast to other peers
        transports.forEach { transport ->
            transport.broadcast(forwardedMessage, excludePeerId = fromPeerId)
        }
    }

    suspend fun sendMessage(message: MessageEntity) {
        processedMessages[message.messageId] = System.currentTimeMillis()
        transports.forEach { transport ->
            transport.broadcast(message)
        }
    }
}

/**
 * Interface that Bluetooth and WiFi Direct transports must implement
 */
interface MeshTransport {
    suspend fun broadcast(message: MessageEntity, excludePeerId: String? = null)
}
