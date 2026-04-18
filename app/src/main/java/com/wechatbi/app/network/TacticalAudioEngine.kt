package com.wechatbi.app.network

import android.annotation.SuppressLint
import android.media.*
import android.util.Log
import kotlinx.coroutines.*
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Tactical Audio Engine for Real-time Radio (PTT) and Voice Messages.
 */
class TacticalAudioEngine(private val onAudioChunk: (ByteArray) -> Unit) {
    private val TAG = "TacticalAudioEngine"
    
    // Audio Configuration for low bandwidth (optimized for mesh relay)
    private val SAMPLE_RATE = 8000 // 8kHz is enough for voice and saves bandwidth
    private val CHANNEL_CONFIG = AudioFormat.CHANNEL_IN_MONO
    private val AUDIO_FORMAT = AudioFormat.ENCODING_PCM_16BIT
    private val BUFFER_SIZE = AudioRecord.getMinBufferSize(SAMPLE_RATE, CHANNEL_CONFIG, AUDIO_FORMAT)

    private var audioRecord: AudioRecord? = null
    private var audioTrack: AudioTrack? = null
    private val isRecording = AtomicBoolean(false)
    private val scope = CoroutineScope(Dispatchers.IO)

    @SuppressLint("MissingPermission")
    fun startPTT() {
        if (isRecording.get()) return
        isRecording.set(true)
        
        audioRecord = AudioRecord(
            MediaRecorder.AudioSource.MIC,
            SAMPLE_RATE,
            CHANNEL_CONFIG,
            AUDIO_FORMAT,
            BUFFER_SIZE
        )

        audioRecord?.startRecording()
        
        scope.launch {
            val buffer = ByteArray(1024) // Small chunks for low-latency mesh streaming
            while (isRecording.get()) {
                val read = audioRecord?.read(buffer, 0, buffer.size) ?: 0
                if (read > 0) {
                    onAudioChunk(buffer.copyOf(read))
                }
            }
            audioRecord?.stop()
            audioRecord?.release()
            audioRecord = null
        }
    }

    fun stopPTT() {
        isRecording.set(false)
    }

    /**
     * Play incoming Radio (PTT) chunks with jitter buffer for stability.
     */
    private val jitterBuffer = java.util.concurrent.PriorityBlockingQueue<AudioChunk>()
    private val JITTER_DELAY_MS = 300L // 300ms buffer to handle network variance
    private var isPlayingStream = false

    data class AudioChunk(val timestamp: Long, val data: ByteArray) : Comparable<AudioChunk> {
        override fun compareTo(other: AudioChunk): Int = this.timestamp.compareTo(other.timestamp)
    }

    fun playAudioStream(chunk: ByteArray, timestamp: Long) {
        jitterBuffer.offer(AudioChunk(timestamp, chunk))
        
        if (!isPlayingStream) {
            isPlayingStream = true
            scope.launch {
                // Wait for initial buffer fill
                delay(JITTER_DELAY_MS)
                
                while (isPlayingStream && !jitterBuffer.isEmpty()) {
                    val next = jitterBuffer.poll()
                    if (next != null) {
                        writeToTrack(next.data)
                    }
                    // Small delay to prevent tight loop if buffer is nearly empty
                    if (jitterBuffer.size < 2) delay(20)
                }
                isPlayingStream = false
            }
        }
    }

    private fun writeToTrack(chunk: ByteArray) {
        if (audioTrack == null) {
            audioTrack = AudioTrack.Builder()
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build()
                )
                .setAudioFormat(
                    AudioFormat.Builder()
                        .setEncoding(AUDIO_FORMAT)
                        .setSampleRate(SAMPLE_RATE)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                        .build()
                )
                .setBufferSizeInBytes(BUFFER_SIZE)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build()
            audioTrack?.play()
        }
        
        audioTrack?.write(chunk, 0, chunk.size)
    }

    fun release() {
        stopPTT()
        audioTrack?.stop()
        audioTrack?.release()
    }
}
