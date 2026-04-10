package com.avimoney.sms

import android.Manifest
import android.content.pm.PackageManager
import android.util.Log
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener

/**
 * React Native Native Module for SMS ingestion.
 *
 * Exposed to JS as: NativeModules.SmsModule
 *
 * Events emitted:
 *   "onSmsTransaction" → { amount, type, merchant, timestamp, smsHash }
 *
 * Methods (callable from JS):
 *   checkPermissions(promise)  → resolves Boolean
 *   requestPermissions(promise) → resolves Boolean
 */
class SmsModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private const val TAG = "SmsModule"
        const val EVENT_SMS_TRANSACTION = "onSmsTransaction"
        private const val SMS_PERMISSION_REQUEST_CODE = 9001

        @Volatile
        private var instance: SmsModule? = null

        /** Called by SmsReceiver when a valid transaction SMS is parsed. */
        fun onTransactionReceived(parsed: HdfcSmsParser.ParsedTransaction) {
            instance?.emitTransaction(parsed)
        }
    }

    init {
        instance = this
    }

    override fun getName(): String = "SmsModule"

    override fun onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy()
        instance = null
    }

    // ── JS-callable methods ──────────────────────────────────────────────────

    @ReactMethod
    fun checkPermissions(promise: Promise) {
        promise.resolve(hasPermissions())
    }

    @ReactMethod
    fun requestPermissions(promise: Promise) {
        if (hasPermissions()) {
            promise.resolve(true)
            return
        }

        val activity = currentActivity
        if (activity == null) {
            promise.reject("NO_ACTIVITY", "No current activity available")
            return
        }

        val permissionAwareActivity = activity as? PermissionAwareActivity
        if (permissionAwareActivity == null) {
            promise.reject("NOT_PERMISSION_AWARE", "Activity does not support permission requests")
            return
        }

        permissionAwareActivity.requestPermissions(
            arrayOf(
                Manifest.permission.READ_SMS,
                Manifest.permission.RECEIVE_SMS
            ),
            SMS_PERMISSION_REQUEST_CODE,
            PermissionListener { requestCode, _, grantResults ->
                if (requestCode == SMS_PERMISSION_REQUEST_CODE) {
                    val allGranted = grantResults.isNotEmpty() &&
                        grantResults.all { it == PackageManager.PERMISSION_GRANTED }
                    promise.resolve(allGranted)
                    true
                } else {
                    false
                }
            }
        )
    }

    // ── Internal ─────────────────────────────────────────────────────────────

    private fun hasPermissions(): Boolean {
        val ctx = reactContext
        return ContextCompat.checkSelfPermission(ctx, Manifest.permission.READ_SMS) ==
            PackageManager.PERMISSION_GRANTED &&
            ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECEIVE_SMS) ==
            PackageManager.PERMISSION_GRANTED
    }

    private fun emitTransaction(parsed: HdfcSmsParser.ParsedTransaction) {
        if (!reactContext.hasActiveCatalystInstance()) return

        val params = Arguments.createMap().apply {
            putDouble("amount", parsed.amount)
            putString("type", parsed.type)
            putString("merchant", parsed.merchant)
            putDouble("timestamp", parsed.timestamp.toDouble())
            putString("smsHash", parsed.smsHash)
        }

        reactContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(EVENT_SMS_TRANSACTION, params)

        Log.d(TAG, "Emitted $EVENT_SMS_TRANSACTION: amount=${parsed.amount} type=${parsed.type}")
    }
}
