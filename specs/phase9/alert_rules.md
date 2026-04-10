# Phase 9 - Alert Rules

## 1. Overspending Alert

Condition:
todaySpent > recommendedDailySpend

Severity:
HIGH

Message:
"You are overspending today. Try to limit further expenses."

---

## 2. Budget Threshold Alert

Condition:
totalSpent >= 0.8 * budget

Severity:
MEDIUM

Message:
"You have used 80% of your budget."

---

## 3. Prediction Risk Alert

Condition:
riskLevel = HIGH

Severity:
HIGH

Message:
"You are likely to exceed your budget this month."

---

## 4. Spending Spike Alert

Condition:
todaySpent > 1.5 * averageDailySpend

Severity:
MEDIUM

Message:
"Your spending today is higher than usual."