# Phase 8 - Functional Requirements

## Merchant Normalization

- The system shall normalize merchant names into a standard format.
- Variations of the same merchant shall map to a single canonical name.

---

## Category Assignment

- The system shall assign categories automatically based on merchant.
- Default category shall be "uncategorized" if no match found.

---

## Processing Layer

- The system shall process transactions before storing them.
- Applies to:
  - SMS transactions
  - manual transactions

---

## Extensibility

- The system shall allow adding new normalization rules easily.