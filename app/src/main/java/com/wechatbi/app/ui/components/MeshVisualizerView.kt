package com.wechatbi.app.ui.components

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.util.AttributeSet
import android.view.View
import com.wechatbi.app.data.PeerEntity

/**
 * Custom View to visualize the Mesh network topology.
 */
class MeshVisualizerView @JvmOverloads constructor(
    context: Context, attrs: AttributeSet? = null, defStyleAttr: Int = 0
) : View(context, attrs, defStyleAttr) {

    private var peers: List<PeerEntity> = emptyList()
    
    private val nodePaint = Paint().apply {
        color = Color.parseColor("#4F46E5")
        style = Paint.Style.FILL
        isAntiAlias = true
    }
    
    private val linePaint = Paint().apply {
        color = Color.parseColor("#303030")
        strokeWidth = 4f
        isAntiAlias = true
    }

    private val textPaint = Paint().apply {
        color = Color.WHITE
        textSize = 30f
        textAlign = Paint.Align.CENTER
        isAntiAlias = true
    }

    fun updatePeers(newPeers: List<PeerEntity>) {
        this.peers = newPeers
        invalidate()
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        if (width == 0 || height == 0) return

        val centerX = width / 2f
        val centerY = height / 2f
        
        // Draw My Node
        canvas.drawCircle(centerX, centerY, 40f, nodePaint.apply { color = Color.parseColor("#4F46E5") })
        canvas.drawText("Me", centerX, centerY + 70f, textPaint)

        // Draw Neighbors in a circle
        if (peers.isNotEmpty()) {
            val radius = Math.min(width, height) / 3f
            val angleStep = 2 * Math.PI / peers.size

            peers.forEachIndexed { index, peer ->
                val angle = index * angleStep
                val peerX = centerX + radius * Math.cos(angle).toFloat()
                val peerY = centerY + radius * Math.sin(angle).toFloat()

                // Draw line to neighbor
                canvas.drawLine(centerX, centerY, peerX, peerY, linePaint.apply { 
                    color = if (peer.isConnected) Color.GRAY else Color.parseColor("#202020")
                })

                // Draw Neighbor Node
                canvas.drawCircle(peerX, peerY, 30f, nodePaint.apply { 
                    color = if (peer.connectionType == "BLUETOOTH") Color.parseColor("#3B82F6") else Color.parseColor("#10B981")
                })
                
                canvas.drawText(peer.deviceName, peerX, peerY + 60f, textPaint)
            }
        }
    }
}
