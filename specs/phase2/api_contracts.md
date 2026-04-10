# Phase 2 - API Contracts

## Budget

### Create / Update Budget

POST /budget

Request:
{
  "amount": number
}

Response:
{
  "id": string,
  "amount": number
}

---

### Get Current Budget

GET /budget

Response:
{
  "amount": number,
  "startDate": string,
  "endDate": string
}

---

## Analytics

### Get Dashboard Data

GET /analytics/dashboard

Response:
{
  "totalSpent": number,
  "remainingBudget": number,
  "recommendedDailySpend": number,
  "todaySpent": number,
  "spendingStatus": "SAFE" | "WARNING" | "OVERSPEND"
}