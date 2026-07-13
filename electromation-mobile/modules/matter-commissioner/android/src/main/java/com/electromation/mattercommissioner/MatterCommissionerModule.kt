package com.electromation.mattercommissioner

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat
import androidx.core.app.ActivityCompat
import com.facebook.react.bridge.*
import kotlinx.coroutines.*

class MatterCommissionerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val moduleScope = CoroutineScope(Dispatchers.Main + SupervisorJob())

    override fun getName() = "MatterCommissioner"

    @ReactMethod
    fun requestBlePermissions(promise: Promise) {
        val activity = getCurrentActivity() ?: run {
            promise.reject("NO_ACTIVITY", "No activity available")
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val perms = arrayOf(
                Manifest.permission.BLUETOOTH_SCAN,
                Manifest.permission.BLUETOOTH_CONNECT,
                Manifest.permission.ACCESS_FINE_LOCATION
            )
            val denied = perms.filter {
                ContextCompat.checkSelfPermission(activity, it) != PackageManager.PERMISSION_GRANTED
            }

            val result = Arguments.createMap()
            result.putBoolean("granted", denied.isEmpty())
            val deniedArr = Arguments.createArray()
            denied.forEach { deniedArr.pushString(it) }
            result.putArray("denied", deniedArr)
            if (denied.isNotEmpty()) {
                ActivityCompat.requestPermissions(activity, denied.toTypedArray(), 1)
            }
            promise.resolve(result)
        } else {
            val result = Arguments.createMap()
            result.putBoolean("granted", true)
            result.putArray("denied", Arguments.createArray())
            if (denied.isNotEmpty()) {
                ActivityCompat.requestPermissions(activity, denied.toTypedArray(), 1)
            }
            promise.resolve(result)
        }
    }

    override fun onCatalystInstanceDestroy() {
        moduleScope.cancel()
        super.onCatalystInstanceDestroy()
    }
}

