# Phase 5 - Domain Logic

## Time Scope

- Only transactions within the current month shall be considered.

---

## Category Spend

categorySpend[category] = sum(amount)
WHERE:
- type = "debit"
- timestamp within current month

---

## Total Spent

totalSpent = sum of all debit transactions in current month

---

## Category Percentage

categoryPercentage = (categorySpend / totalSpent) * 100

If totalSpent = 0:
  categoryPercentage = 0

---

## Sorting

- Categories sorted in descending order of spend

---

## Top Categories

- topCategories = first 5 categories after sorting