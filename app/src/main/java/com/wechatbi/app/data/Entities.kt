package com.wechatbi.app.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "messages")
data class MessageEntity(
    @PrimaryKey
    val messageId: String,
    val senderId: String,
    val receiverId: String?, // Null for broadcast
    val senderName: String,
    val content: String, // Encrypted content (Text or Base64 Audio Chunk)
    val timestamp: Long,
    val isMine: Boolean,
    val messageType: String, // "TEXT", "RADIO", "VOICE"
    val connectionType: String, // "BLUETOOTH", "WIFI_DIRECT", "MESH"
    val hopCount: Int = 10, // TTL
    val originTimestamp: Long = timestamp
)

@Entity(tableName = "peers")
data class PeerEntity(
    @PrimaryKey
    val deviceId: String, // Use MAC or semi-permanent ID
    val deviceName: String,
    val lastSeen: Long,
    val connectionType: String,
    val signalStrength: Int = 0, // RSSI for BT, maybe dummy for WiFi
    val isConnected: Boolean = false,
    val stabilityScore: Int = 0, // Calculated 0-100
    val peerBatteryLevel: Int = -1 // -1 = unknown
)
