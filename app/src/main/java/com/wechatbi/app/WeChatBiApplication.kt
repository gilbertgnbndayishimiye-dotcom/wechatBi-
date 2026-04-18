package com.wechatbi.app

import android.app.Application
import com.wechatbi.app.data.AppDatabase
import com.wechatbi.app.network.MeshRouter
import com.wechatbi.app.network.NetworkManager

class WeChatBiApplication : Application() {

    // Global mesh components
    lateinit var meshRouter: MeshRouter
    lateinit var networkManager: NetworkManager
    lateinit var database: AppDatabase

    override fun onCreate() {
        super.onCreate()
        
        database = AppDatabase.getDatabase(this)
        meshRouter = MeshRouter()
        networkManager = NetworkManager(this, meshRouter)
        
        // Start background services if needed
    }
}
