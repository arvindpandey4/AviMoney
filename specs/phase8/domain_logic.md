# Phase 8 - Domain Logic

## Input

Transaction:
- merchant (raw)
- amount
- type

---

## Step 1: Normalize Merchant

FOR each mapping:
  IF rawMerchant contains any pattern:
    merchant = normalizedName

ELSE:
  merchant = rawMerchant

---

## Step 2: Assign Category

IF merchant matched:
  category = mapping.category

ELSE:
  category = "uncategorized"

---

## Step 3: Clean Merchant String

- Remove numbers
- Remove special characters
- Trim spaces
- Convert to uppercase

---

## Step 4: Output

Transaction:
- merchant (normalized)
- category (assigned)