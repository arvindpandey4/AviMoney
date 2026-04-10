# Phase 3 - API Contracts

## Prediction

### Get Prediction Data

GET /analytics/prediction

Response:
{
  "averageDailySpend": number,
  "predictedMonthlySpend": number,
  "riskScore": number,
  "riskLevel": "LOW" | "MEDIUM" | "HIGH"
}