package com.wechatbi.app.ui

import android.app.Application
import android.util.Base64
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.wechatbi.app.WeChatBiApplication
import com.wechatbi.app.data.AppDatabase
import com.wechatbi.app.data.EncryptionUtils
import com.wechatbi.app.data.MessageEntity
import com.wechatbi.app.network.ChatRepository
import com.wechatbi.app.network.MeshRouter
import com.wechatbi.app.network.NetworkManager
import com.wechatbi.app.network.TacticalAudioEngine
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class MeshViewModel(application: Application) : AndroidViewModel(application) {
    
    private val app = application as WeChatBiApplication
    
    val networkManager = app.networkManager
    val chatRepository = ChatRepository(app.database.messageDao(), app.meshRouter)
    
    private val audioEngine = TacticalAudioEngine { chunk ->
        viewModelScope.launch {
            chatRepository.sendRadioChunk(chunk)
        }
    }

    init {
        // Listen for incoming radio chunks
        viewModelScope.launch {
            app.meshRouter.incomingRadioData.collectLatest { message ->
                try {
                    val decoded = EncryptionUtils.decrypt(Base64.decode(message.content, Base64.DEFAULT))
                    val audioData = Base64.decode(decoded, Base64.DEFAULT)
                    audioEngine.playAudioStream(audioData, message.originTimestamp)
                } catch (e: Exception) {
                }
            }
        }
    }

    val allMessages = chatRepository.allMessages
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
        
    val activePeers = networkManager.activePeers
    val isScanning = networkManager.isScanning

    fun startDiscovery() {
        networkManager.startDiscovery()
    }

    fun stopDiscovery() {
        networkManager.stopDiscovery()
    }

    fun startPTT() {
        audioEngine.startPTT()
    }

    fun stopPTT() {
        audioEngine.stopPTT()
    }

    fun sendMessage(content: String, type: String = "TEXT") {
        viewModelScope.launch {
            chatRepository.sendMessage(content, type)
        }
    }

    override fun onCleared() {
        super.onCleared()
        audioEngine.release()
        networkManager.stopDiscovery()
    }
}
