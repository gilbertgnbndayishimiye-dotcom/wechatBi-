package com.wechatbi.app.network

import android.util.Base64
import com.wechatbi.app.data.EncryptionUtils
import com.wechatbi.app.data.MessageDao
import com.wechatbi.app.data.MessageEntity
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

class ChatRepository(
    private val messageDao: MessageDao,
    private val meshRouter: MeshRouter
) {
    // Decrypt messages before showing in UI
    val allMessages: Flow<List<MessageEntity>> = messageDao.getAllMessages().map { messages ->
        messages.map { msg ->
            try {
                val decrypted = EncryptionUtils.decrypt(Base64.decode(msg.content, Base64.DEFAULT))
                msg.copy(content = decrypted)
            } catch (e: Exception) {
                msg.copy(content = "[Decryption Failed]")
            }
        }
    }

    suspend fun sendMessage(content: String, type: String = "TEXT", receiverId: String? = null) {
        val encryptedContent = Base64.encodeToString(EncryptionUtils.encrypt(content), Base64.DEFAULT)
        val message = MessageEntity(
            messageId = java.util.UUID.randomUUID().toString(),
            senderId = "my_local_id",
            receiverId = receiverId,
            senderName = "Me",
            content = encryptedContent,
            timestamp = System.currentTimeMillis(),
            isMine = true,
            messageType = type,
            connectionType = "MESH",
            hopCount = 10
        )
        // Store locally (only TEXT and VOICE, RADIO/PTT is transient)
        if (type != "RADIO") {
            messageDao.insertMessage(message)
        }
        // Send via Mesh
        meshRouter.sendMessage(message)
    }

    /**
     * Special high-speed path for PTT chunks
     */
    suspend fun sendRadioChunk(chunk: ByteArray) {
        val chunkBase64 = Base64.encodeToString(EncryptionUtils.encrypt(Base64.encodeToString(chunk, Base64.DEFAULT)), Base64.DEFAULT)
        val message = MessageEntity(
            messageId = "radio_" + java.util.UUID.randomUUID().toString(),
            senderId = "my_local_id",
            receiverId = null,
            senderName = "Radio",
            content = chunkBase64,
            timestamp = System.currentTimeMillis(),
            isMine = true,
            messageType = "RADIO",
            connectionType = "MESH",
            hopCount = 5 // Less hops for low-latency streaming
        )
        meshRouter.sendMessage(message)
    }

    suspend fun handleIncomingMeshMessage(message: MessageEntity) {
        if (messageDao.exists(message.messageId) == 0) {
            messageDao.insertMessage(message.copy(isMine = false))
            
            // Periodic cleanup (approx 1% of messages)
            if (java.util.Random().nextInt(100) == 0) {
                messageDao.cleanupOldMessages()
            }
        }
    }
}
