# Phase 2 - Functional Requirements

## Budget

- The system shall allow users to create a budget.
- The system shall support only monthly budgets in Phase 2.
- Each user shall have only one active budget.

- The system shall allow updating the budget amount.

---

## Budget Period

- The budget period shall start on the 1st day of the current month.
- The budget period shall end on the last day of the current month.

---

## Spending Aggregation

- The system shall calculate total spending for the current budget period.
- Only transactions with type = "debit" shall be included in spending calculations.

---

## Remaining Budget

- The system shall calculate remaining budget as:

  remainingBudget = budgetAmount - totalSpent

---

## Daily Spending Calculation

- The system shall calculate daysRemaining as:

  daysRemaining = (endOfMonth - currentDate)

- The system shall calculate recommendedDailySpend as:

  recommendedDailySpend = remainingBudget / daysRemaining

- If daysRemaining = 0, recommendedDailySpend shall equal remainingBudget.

---

## Today's Spending

- The system shall calculate today's spending using transactions with today's date.

---

## Spending Status

The system shall determine spending status as:

- If todaySpent > recommendedDailySpend → OVERSPEND
- If todaySpent >= 0.8 * recommendedDailySpend → WARNING
- Else → SAFE

---

## Analytics Endpoint

- The system shall provide a summary of financial data including:
  - totalSpent
  - remainingBudget
  - recommendedDailySpend
  - todaySpent
  - spendingStatus