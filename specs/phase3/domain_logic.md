# Phase 3 - Domain Logic

## Time Definitions

- currentDate = system current date (UTC)
- startOfMonth = first day of current month
- endOfMonth = last day of current month
- daysInMonth = total number of days in current month

---

## Last 7 Days Window

- last7DaysStart = currentDate - 7 days

---

## Daily Spend (Per Day)

- For each of the last 7 days, compute total debit spending for that day.

- If no transactions exist for a day, treat spend as 0.

---

## Average Daily Spend

averageDailySpend = sum(spend over last 7 days) / 7

---

## Predicted Monthly Spend

predictedMonthlySpend = averageDailySpend * daysInMonth

---

## Overspending Risk Score

riskScore = predictedMonthlySpend / budget.amount

---

## Risk Classification

IF riskScore < 0.9:
  riskLevel = "LOW"

ELSE IF riskScore >= 0.9 AND riskScore <= 1.1:
  riskLevel = "MEDIUM"

ELSE:
  riskLevel = "HIGH"

---

## Edge Cases

1. If no transactions exist:
   averageDailySpend = 0
   predictedMonthlySpend = 0
   riskScore = 0
   riskLevel = LOW

2. If budget does not exist:
   throw NotFoundException