# Phase 2 - Domain Logic

## Time Definitions

- currentDate = system current date (UTC)
- startOfMonth = first day of current month (00:00:00)
- endOfMonth = last day of current month (23:59:59)

---

## Total Spent

totalSpent = sum(amount)
WHERE:
- transaction.userId = current user
- transaction.type = "debit"
- transaction.timestamp BETWEEN startOfMonth AND currentDate

---

## Remaining Budget

remainingBudget = budget.amount - totalSpent

---

## Days Remaining

daysRemaining = number of days between currentDate and endOfMonth

If daysRemaining <= 0:
  daysRemaining = 1

---

## Recommended Daily Spend

recommendedDailySpend = remainingBudget / daysRemaining

---

## Today's Spending

todaySpent = sum(amount)
WHERE:
- transaction.userId = current user
- transaction.type = "debit"
- transaction.timestamp is within today (00:00–23:59)

---

## Spending Status

IF todaySpent > recommendedDailySpend:
  status = "OVERSPEND"

ELSE IF todaySpent >= 0.8 * recommendedDailySpend:
  status = "WARNING"

ELSE:
  status = "SAFE"