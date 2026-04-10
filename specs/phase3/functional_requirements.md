# Phase 3 - Functional Requirements

## Prediction Calculation

- The system shall calculate predictedMonthlySpend using recent spending behavior.

- The system shall use a rolling average of the last 7 days of spending.

---

## Overspending Risk

- The system shall calculate a risk score comparing predictedMonthlySpend to budget.

- The system shall classify risk into categories:
  - LOW
  - MEDIUM
  - HIGH

---

## Data Scope

- Only transactions with type = "debit" shall be used.
- Only transactions within the current month shall be considered.

---

## Prediction Endpoint

- The system shall expose an endpoint that returns:
  - predictedMonthlySpend
  - averageDailySpend
  - riskScore
  - riskLevel