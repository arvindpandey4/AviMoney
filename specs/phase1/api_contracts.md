# Phase 1 - API Contracts

## Authentication

POST /auth/google

Request:
{
  "idToken": string
}

Response:
{
  "token": string,
  "user": {
    "id": string,
    "email": string,
    "name": string
  }
}

---

## Transactions

### Create Transaction

POST /transactions

Headers:
Authorization: Bearer <token>

Request:
{
  "amount": number,
  "merchant": string,
  "category": string,
  "type": "debit" | "credit",
  "source": "sms" | "manual",
  "timestamp": number,
  "smsHash": string (required if source = "sms")
}

Response:
{
  "id": string
}

Errors:
- 400 Invalid payload
- 409 Duplicate SMS transaction

---

### Get Transactions

GET /transactions

Headers:
Authorization: Bearer <token>

Response:
[
  {
    "id": string,
    "amount": number,
    "merchant": string,
    "category": string,
    "type": string,
    "source": string,
    "timestamp": number
  }
]

---

### Update Transaction

PUT /transactions/:id

Headers:
Authorization: Bearer <token>

Request:
{
  "amount": number,
  "merchant": string,
  "category": string
}

Response:
{
  "success": true
}

---

### Delete Transaction

DELETE /transactions/:id

Headers:
Authorization: Bearer <token>

Response:
{
  "success": true
}