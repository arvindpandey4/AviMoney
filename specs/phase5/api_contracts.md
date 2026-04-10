# Phase 5 - API Contracts

## Category Analytics

GET /analytics/categories

Response:
{
  "totalSpent": number,
  "categoryBreakdown": [
    {
      "category": string,
      "amount": number,
      "percentage": number
    }
  ],
  "topCategories": [
    {
      "category": string,
      "amount": number
    }
  ]
}