# Phase 1 - Data Models

## User

- _id: ObjectId
- email: string (unique)
- name: string
- oauthProvider: string ("google")
- createdAt: Date
- updatedAt: Date

---

## Transaction

- _id: ObjectId
- userId: ObjectId (reference to User)
- amount: number
- merchant: string
- category: string
- type: string ("debit" | "credit")
- source: string ("sms" | "manual")
- timestamp: number
- smsHash: string (required if source = sms)
- createdAt: Date
- updatedAt: Date

Indexes:

- userId index
- smsHash unique index (sparse)