# Phase 9 - API Contracts

## Get Alerts

GET /alerts

Response:
[
  {
    "id": string,
    "type": string,
    "message": string,
    "severity": string,
    "createdAt": string,
    "isRead": boolean
  }
]

---

## Mark as Read

PATCH /alerts/:id/read

Response:
{
  success: true
}