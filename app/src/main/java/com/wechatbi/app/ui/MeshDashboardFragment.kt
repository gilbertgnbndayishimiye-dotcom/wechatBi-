package com.wechatbi.app.ui

import android.annotation.SuppressLint
import android.os.Bundle
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import androidx.lifecycle.lifecycleScope
import com.wechatbi.app.databinding.FragmentMeshDashboardBinding
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch

class MeshDashboardFragment : Fragment() {

    private var _binding: FragmentMeshDashboardBinding? = null
    private val binding get() = _binding!!
    private val viewModel: MeshViewModel by viewModels()

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentMeshDashboardBinding.inflate(inflater, container, false)
        return binding.root
    }

    @SuppressLint("ClickableViewAccessibility")
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.scan_switch.setOnCheckedChangeListener { _, isChecked ->
            if (isChecked) viewModel.startDiscovery() else viewModel.stopDiscovery()
        }

        // PTT Feature: Handle Hold-to-Transmit
        binding.ptt_button.setOnTouchListener { v, event ->
            when(event.action) {
                MotionEvent.ACTION_DOWN -> {
                    v.animate().scaleX(0.9f).scaleY(0.9f).setDuration(100).start()
                    viewModel.startPTT()
                    binding.ptt_label.text = "TRANSMITTING..."
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    v.animate().scaleX(1.1f).scaleY(1.1f).setDuration(100).start()
                    viewModel.stopPTT()
                    binding.ptt_label.text = "HOLD TO TRANSMIT"
                }
            }
            true
        }

        // Mode Switching
        binding.mode_toggle.addOnButtonCheckedListener { group, checkedId, isChecked ->
            if (isChecked) {
                when(checkedId) {
                    binding.btn_radio.id -> {
                        binding.ptt_button.visibility = View.VISIBLE
                        binding.ptt_label.visibility = View.VISIBLE
                    }
                    else -> {
                        binding.ptt_button.visibility = View.GONE
                        binding.ptt_label.visibility = View.GONE
                    }
                }
            }
        }

        viewLifecycleOwner.lifecycleScope.launch {
            viewModel.activePeers.collectLatest { peers ->
                binding.mesh_visualizer.updatePeers(peers)
                binding.peer_count.text = "Active Peers: ${peers.size}"
                val connectedCount = peers.count { it.isConnected }
                binding.connection_status.text = "Status: $connectedCount Connected"
            }
        }

        viewLifecycleOwner.lifecycleScope.launch {
            viewModel.isScanning.collect { isScanning ->
                binding.scan_switch.isChecked = isScanning
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
