# Phase 7 - Functional Requirements

## SMS Reading

- The app shall read incoming SMS messages.
- The app shall filter only bank-related SMS.

---

## Parsing

- The app shall extract:
  - amount
  - transaction type (debit/credit)
  - merchant (if available)
  - timestamp

---

## Integration

- The app shall send parsed data to backend API.

---

## Deduplication

- The app shall avoid sending duplicate transactions.

---

## Supported Banks

- Phase 7: HDFC SMS format (primary)
- Extensible for other banks later