package com.avimoney.sms

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony
import android.util.Log

/**
 * BroadcastReceiver that listens for incoming SMS messages.
 * Filters and parses bank-related SMS, then forwards to SmsModule.
 */
class SmsReceiver : BroadcastReceiver() {

    companion object {
        private const val TAG = "SmsReceiver"
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return

        val messages = Telephony.Sms.Intents.getMessagesFromIntent(intent)
        if (messages.isNullOrEmpty()) return

        val receivedAt = System.currentTimeMillis()

        // Concatenate multi-part SMS
        val body = messages.joinToString("") { it.messageBody ?: "" }
        val sender = messages.firstOrNull()?.originatingAddress ?: ""

        Log.d(TAG, "SMS received from: $sender")

        val parsed = HdfcSmsParser.parse(body, receivedAt)
        if (parsed == null) {
            Log.d(TAG, "SMS not a bank transaction, skipping")
            return
        }

        Log.d(TAG, "Parsed transaction: amount=${parsed.amount}, type=${parsed.type}, merchant=${parsed.merchant}")

        // Forward to the React Native module
        SmsModule.onTransactionReceived(parsed)
    }
}
