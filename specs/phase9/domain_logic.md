# Phase 9 - Domain Logic

## Evaluation Flow

FOR each user:

1. Fetch:
   - dashboard data
   - prediction data

2. Apply alert rules

3. For each triggered condition:
   - check cooldown
   - create alert if valid

---

## Cooldown Logic

- Each alert type has cooldown (e.g., 6 hours)
- Prevent repeated alerts

---

## Deduplication

- Do not create identical alerts within cooldown window