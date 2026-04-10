# Phase 5 - Functional Requirements

## Category Usage

- The system shall use the "category" field from transactions.
- All category calculations shall consider only transactions with type = "debit".

---

## Category Aggregation

- The system shall compute total spend per category for the current month.

---

## Top Categories

- The system shall return top categories sorted by spend (descending).
- The system shall limit top categories to top 5.

---

## Category Percentage

- The system shall compute percentage contribution of each category:

  categoryPercentage = (categorySpend / totalSpent) * 100

---

## Analytics Extension

- The system shall extend analytics to include:
  - categoryBreakdown
  - topCategories