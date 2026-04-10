# Phase 1 - Functional Requirements

## Authentication

- The system shall authenticate users using Google OAuth ID tokens.
- The system shall verify the ID token using Google public keys.
- The system shall create a new user if the user does not exist.
- The system shall return a JWT token after successful authentication.

---

## Transaction Creation

- The system shall allow authenticated users to create transactions.
- The system shall validate all incoming transaction payloads.

Validation rules:
- amount must be greater than 0
- type must be either "debit" or "credit"
- source must be either "sms" or "manual"
- timestamp must be a valid number

---

## SMS Transactions

- The system shall accept transactions with source = "sms".
- The system shall require smsHash for SMS transactions.
- The system shall reject duplicate SMS transactions based on smsHash.

---

## Manual Transactions

- The system shall allow transactions with source = "manual".
- smsHash shall not be required for manual transactions.

---

## Transaction Storage

- The system shall store all transactions in MongoDB.
- Each transaction shall be associated with a userId.

---

## Transaction Retrieval

- The system shall return all transactions for a user.
- Transactions shall be sorted in descending order of timestamp.

---

## Transaction Update

- The system shall allow updating:
  - amount
  - merchant
  - category

- The system shall not allow updating:
  - userId
  - source
  - smsHash

---

## Transaction Deletion

- The system shall allow users to delete their own transactions.

---

## Authorization

- All transaction endpoints shall require authentication.
- Users shall only access their own transactions.