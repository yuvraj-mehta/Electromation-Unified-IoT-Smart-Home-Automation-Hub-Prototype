package com.electromation.mattercommissioner

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.IntentSender
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.*
import com.google.android.gms.home.matter.Matter
import com.google.android.gms.home.matter.commissioning.CommissioningRequest
import com.google.android.gms.home.matter.commissioning.CommissioningResult
import kotlinx.coroutines.*
import kotlinx.coroutines.tasks.await

class MatterCommissionerModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext), ActivityEventListener {

    private val moduleScope = CoroutineScope(Dispatchers.Main + SupervisorJob())
    private var pendingPromise: Promise? = null

    companion object {
        private const val COMMISSIONING_REQUEST_CODE = 1001
    }

    init {
        reactContext.addActivityEventListener(this)
    }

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
            promise.resolve(result)
        } else {
            val result = Arguments.createMap()
            result.putBoolean("granted", true)
            result.putArray("denied", Arguments.createArray())
            promise.resolve(result)
        }
    }

    @ReactMethod
    fun commissionDevice(pairingCode: String, promise: Promise) {
        val activity = getCurrentActivity() ?: run {
            promise.reject("NO_ACTIVITY", "Cannot commission: no active Activity")
            return
        }

        if (pendingPromise != null) {
            promise.reject("ALREADY_COMMISSIONING", "A commissioning process is already in progress")
            return
        }

        pendingPromise = promise

        moduleScope.launch {
            try {
                android.util.Log.d("MatterCommissioner", "Sending payload for commissioning: $pairingCode")

                val requestBuilder = CommissioningRequest.builder()
                if (pairingCode.isNotEmpty()) {
                    requestBuilder.setOnboardingPayload(pairingCode)
                }
                val request = requestBuilder.build()

                val intentSender = Matter.getCommissioningClient(activity)
                    .commissionDevice(request)
                    .await()

                activity.startIntentSenderForResult(intentSender, COMMISSIONING_REQUEST_CODE, null, 0, 0, 0)

            } catch (e: Exception) {
                pendingPromise?.reject("COMMISSION_FAILED", e.message ?: "Unknown commissioning error", e)
                pendingPromise = null
            }
        }
    }

    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == COMMISSIONING_REQUEST_CODE) {
            val promise = pendingPromise
            pendingPromise = null

            if (promise == null) return

            if (resultCode == Activity.RESULT_OK && data != null) {
                try {
                    val result = CommissioningResult.fromIntentSenderResult(resultCode, data)
                    val deviceName = result.deviceName ?: "Unknown Device"
                    val output = Arguments.createMap()
                    output.putString("nodeId", "MOCK_NODE_" + System.currentTimeMillis())
                    output.putString("deviceName", deviceName)
                    output.putInt("fabricIndex", 1)
                    promise.resolve(output)
                } catch (e: Exception) {
                    promise.reject("COMMISSION_RESULT_ERROR", "Failed to parse result", e)
                }
            } else {
                promise.reject("COMMISSION_CANCELLED", "User cancelled or commissioning failed")
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        // Not used
    }

    override fun onCatalystInstanceDestroy() {
        moduleScope.cancel()
        super.onCatalystInstanceDestroy()
    }
}
