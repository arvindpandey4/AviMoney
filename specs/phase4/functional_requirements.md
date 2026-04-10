# Phase 4 - Functional Requirements

## AI Insight Generation

- The system shall generate financial insights using an LLM.
- The system shall use structured analytics data as input.

---

## Input Data

The system shall pass the following data to the AI layer:

- totalSpent
- remainingBudget
- recommendedDailySpend
- todaySpent
- spendingStatus
- predictedMonthlySpend
- averageDailySpend
- riskScore
- riskLevel

---

## Output Requirements

- The AI response shall be:
  - concise
  - actionable
  - less than 120 words

- The response shall:
  - explain current financial state
  - highlight risk (if any)
  - suggest corrective action

---

## Trigger Rules

The system shall generate insights:

- on API request
- not on every transaction insertion

---

## Error Handling

- If LLM fails:
  - return fallback message:
    "Unable to generate insights at the moment."