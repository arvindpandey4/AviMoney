# Phase 6.1 - API Contracts

## Auth

POST /auth/google

Request:
{
  idToken: string
}

Response:
{
  token: string,
  user: {
    id: string,
    email: string,
    name: string
  }
}

---

## Headers

Authorization: Bearer <token>