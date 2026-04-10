# Phase 4 - Domain Logic

## Input Preparation

- Collect analytics data from AnalyticsService
- Collect prediction data from PredictionService

---

## Insight Context Object

{
  totalSpent,
  remainingBudget,
  recommendedDailySpend,
  todaySpent,
  spendingStatus,
  predictedMonthlySpend,
  averageDailySpend,
  riskScore,
  riskLevel
}

---

## LLM Responsibility

- Interpret data
- Generate explanation
- Suggest actions

---

## Backend Responsibility

- Ensure correctness of numbers
- Ensure prompt structure is consistent
- Limit token usage

---

## Constraints

- LLM must NOT modify numeric values
- LLM must NOT hallucinate new data