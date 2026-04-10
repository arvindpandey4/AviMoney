# Phase 9 - Data Models

## Alert

- _id: ObjectId
- userId: ObjectId
- type: string
- message: string
- severity: "LOW" | "MEDIUM" | "HIGH"
- createdAt: Date
- isRead: boolean

---

## AlertMeta (optional)

- userId
- lastTriggeredAt (per alert type)