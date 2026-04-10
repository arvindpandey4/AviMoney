# Phase 7 - Architecture

## Layers

1. Android Native Layer (Kotlin)
2. SMS Broadcast Receiver
3. Parser Engine
4. React Native Bridge
5. Backend API

---

## Flow

SMS Received
→ BroadcastReceiver
→ Parse message
→ Validate
→ Send to React Native
→ Call backend API