package com.avimoney.sms

import java.security.MessageDigest

/**
 * Deterministic parser for HDFC bank SMS messages.
 * Extracts amount, type, merchant, and timestamp via regex.
 */
object HdfcSmsParser {

    // Filter: only process SMS containing these keywords
    private val REQUIRED_KEYWORDS = listOf("debited", "credited", "Rs")

    // Amount: matches "Rs.1,234.56" or "Rs 1234.56" or "INR 1234.56"
    private val AMOUNT_REGEX = Regex(
        """(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)""",
        RegexOption.IGNORE_CASE
    )

    // Debit patterns
    private val DEBIT_REGEX = Regex("""debited""", RegexOption.IGNORE_CASE)

    // Credit patterns
    private val CREDIT_REGEX = Regex("""credited""", RegexOption.IGNORE_CASE)

    // Merchant: "at <merchant>" or "to <merchant>" followed by a boundary
    private val MERCHANT_REGEX = Regex(
        """(?:at|to)\s+([A-Za-z0-9 &._\-]{2,40})(?:\s+on|\s+for|\.|$)""",
        RegexOption.IGNORE_CASE
    )

    data class ParsedTransaction(
        val amount: Double,
        val type: String,       // "debit" | "credit"
        val merchant: String,
        val timestamp: Long,
        val smsHash: String
    )

    /**
     * Returns null if the SMS is not a relevant bank transaction.
     */
    fun parse(body: String, receivedAt: Long): ParsedTransaction? {
        // Filter: must contain at least one required keyword
        val lower = body.lowercase()
        val hasKeyword = REQUIRED_KEYWORDS.any { lower.contains(it.lowercase()) }
        if (!hasKeyword) return null

        // Extract amount
        val amountMatch = AMOUNT_REGEX.find(body) ?: return null
        val amountStr = amountMatch.groupValues[1].replace(",", "")
        val amount = amountStr.toDoubleOrNull() ?: return null
        if (amount <= 0) return null

        // Determine type
        val type = when {
            DEBIT_REGEX.containsMatchIn(body) -> "debit"
            CREDIT_REGEX.containsMatchIn(body) -> "credit"
            else -> return null
        }

        // Extract merchant (best-effort, fallback to "Unknown")
        val merchant = MERCHANT_REGEX.find(body)
            ?.groupValues?.get(1)
            ?.trim()
            ?.take(40)
            ?: "Unknown"

        // Generate deterministic hash from SMS body for deduplication
        val smsHash = sha256(body.trim())

        return ParsedTransaction(
            amount = amount,
            type = type,
            merchant = merchant,
            timestamp = receivedAt,
            smsHash = smsHash
        )
    }

    private fun sha256(input: String): String {
        val bytes = MessageDigest.getInstance("SHA-256").digest(input.toByteArray())
        return bytes.joinToString("") { "%02x".format(it) }
    }
}
