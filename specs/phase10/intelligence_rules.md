# Phase 10 - Intelligence Rules

## 1. Trend Analysis

Compare:

- last 7 days average
- previous 7 days average

Condition:
increase > 20%

Message:
"Your spending has increased compared to last week."

---

## 2. Category Overspend Insight

Condition:
top category > 40% of total spend

Message:
"You are spending heavily on [category]. Consider reducing it."

---

## 3. Anomaly Detection

Condition:
single transaction > 2x average daily spend

Message:
"Unusual high transaction detected."

---

## 4. Savings Suggestion

Condition:
remainingBudget < projected spending

Message:
"Reduce daily spending by X to stay within budget."

---

## 5. Weekly Summary

Output:

- total spent
- top category
- average daily spend

Message:
"This week you spent X. Most spending was on Y."