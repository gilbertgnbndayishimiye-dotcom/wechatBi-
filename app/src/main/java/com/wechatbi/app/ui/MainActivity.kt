package com.wechatbi.app.ui

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.wechatbi.app.R
import com.wechatbi.app.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // Set initial fragment
        if (savedInstanceState == null) {
            supportFragmentManager.beginTransaction()
                .replace(R.id.nav_host_fragment, MeshDashboardFragment())
                .commit()
        }

        binding.bottom_nav.setOnItemSelectedListener { item ->
            when(item.itemId) {
                R.id.nav_mesh -> {
                    supportFragmentManager.beginTransaction()
                        .replace(R.id.nav_host_fragment, MeshDashboardFragment())
                        .commit()
                    true
                }
                // Add other fragments (Chat, Settings) here
                else -> false
            }
        }
    }
}
