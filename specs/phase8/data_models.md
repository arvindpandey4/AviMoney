# Phase 8 - Data Models

## MerchantMapping

- _id: ObjectId
- rawPatterns: [string]
- normalizedName: string
- category: string

---

## Transaction (Updated Behavior)

- merchant: normalized name
- rawMerchant: original extracted text