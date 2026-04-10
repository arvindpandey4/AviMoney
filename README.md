# AviMoney

> AI-powered personal finance tracking for Android — built with React Native, NestJS, and Groq LLM.

---

## Overview

AviMoney is a mobile-first personal finance application that combines automatic SMS-based transaction ingestion, deterministic analytics, predictive modelling, proactive alerts, and LLM-generated financial insights into a single cohesive experience. It is designed for users who want real-time visibility into their spending without manual data entry.

The system was built using a strict **Spec-Driven Development (SDD)** methodology across 10 phases. Every feature was fully specified through user stories, domain logic, and API contracts before implementation began. All spec documents live in the `specs/` directory.

---

## Features

### Core Tracking
- Automatic transaction ingestion via Android SMS parsing (HDFC; extensible to other banks)
- Manual transaction creation, editing, and deletion
- SMS deduplication via SHA-256 hash-based conflict detection
- Merchant normalisation — raw SMS merchant text mapped to canonical names
- Automatic category assignment based on merchant mapping rules

### Budget & Analytics
- Monthly budget management with upsert support
- Real-time dashboard: total spent, remaining budget, today's spend
- Daily spending recommendations based on remaining budget and days left in the month
- Spending status indicators: `SAFE` / `WARNING` / `OVERSPEND`

### Prediction Engine
- Rolling 7-day average daily spend (clamped to start of month)
- Predicted end-of-month total spend
- Risk scoring: `LOW` / `MEDIUM` / `HIGH`

### Category Intelligence
- Category-wise spending breakdown for the current month
- Percentage contribution per category
- Top 5 categories sorted by spend

### AI Insight Layer
- LLM-generated financial advice via Groq API (`llama3-8b-8192`)
- Prompt constructed from dashboard + prediction + top-3 category data
- Response caching keyed on financial fingerprint to avoid redundant LLM calls
- Graceful fallback message on API failure or missing budget

### Proactive Alert Engine
- Cron-based scheduler runs every 30 minutes across all users
- Alert types: `OVERSPENDING`, `BUDGET_THRESHOLD` (80%), `PREDICTION_RISK`, `SPENDING_SPIKE`
- Per-alert-type 6-hour cooldown to prevent notification spam
- Severity levels: `LOW` / `MEDIUM` / `HIGH`
- Live unread badge on the Alerts tab; mark individual or all alerts as read

### Behavioural Intelligence Engine
- Week-over-week spending trend comparison
- Anomaly detection: single transaction exceeding 2× average daily spend
- Category overspend detection: top category exceeding 40% of total spend
- Savings suggestions based on projected vs. remaining budget
- Weekly financial summary generation
- Fully deterministic — no ML training required

### UX
- Dark-mode fintech UI with consistent design system
- Animated card transitions with staggered entrance delays
- Skeleton loading states with shimmer effect
- Pull-to-refresh on all data screens
- Empty and error states on every screen
- Google OAuth authentication with persistent JWT session

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native 0.73 (TypeScript) |
| State | Zustand |
| HTTP | Axios with JWT interceptor |
| Navigation | React Navigation v6 (bottom tabs + native stack) |
| Persistence | AsyncStorage |
| Backend | NestJS 10 (Node.js, TypeScript) |
| Database | MongoDB Atlas + Mongoose |
| Auth | Passport.js + JWT + Google Auth Library |
| Validation | class-validator + class-transformer |
| Scheduler | NestJS `@nestjs/schedule` (cron) |
| AI | Groq API — `llama3-8b-8192` |
| Native | Android (Kotlin) — SMS BroadcastReceiver |

---

## Architecture

```mermaid
flowchart TD
    subgraph Android["Android Device"]
        SMS[Incoming Bank SMS]
        Receiver[SmsReceiver\nBroadcastReceiver - Kotlin]
        Parser[HdfcSmsParser\nRegex Engine]
        SMS --> Receiver --> Parser
    end

    subgraph App["Mobile App — React Native"]
        Bridge[SmsModule\nReact Native Bridge]
        Zustand[Zustand Stores\nauth / transactions / budget / dashboard / alerts]
        Screens[Screens\nHome / Insights / Transactions / Alerts / Settings]
        Parser -->|Parsed transaction event| Bridge
        Bridge <--> Zustand
        Zustand <--> Screens
    end

    subgraph API["Backend API — NestJS"]
        Auth[Auth Module\nGoogle OAuth + JWT]
        TxModule[Transactions Module\nCRUD + Dedup]
        BudgetModule[Budget Module\nUpsert + Retrieval]
        NormLayer[Data Quality Layer\nMerchant Normalisation + Category]
        Analytics[Analytics Engine\nDashboard + Categories]
        Prediction[Prediction Engine\n7-day Rolling Average]
        AILayer[AI Insight Layer\nGroq LLM]
        AlertEngine[Alert Engine\nCron Scheduler]
        IntelEngine[Intelligence Engine\nTrend + Anomaly + Savings]

        TxModule --> NormLayer --> Analytics
        BudgetModule --> Analytics
        Analytics --> Prediction
        Analytics --> AILayer
        Analytics --> AlertEngine
        Analytics --> IntelEngine
        Prediction --> AILayer
        Prediction --> AlertEngine
    end

    subgraph DB["Database"]
        MongoDB[(MongoDB Atlas\nusers / transactions / budgets / alerts\nmerchant-mappings)]
    end

    subgraph External["External Services"]
        Google[Google OAuth API]
        Groq[Groq API\nllama3-8b-8192]
    end

    App -->|POST /auth/google| Auth
    App -->|CRUD /transactions| TxModule
    App -->|POST GET /budget| BudgetModule
    App -->|GET /analytics/*| Analytics
    App -->|GET /ai/insights| AILayer
    App -->|GET PATCH /alerts| AlertEngine
    App -->|GET /intelligence| IntelEngine

    Auth --> MongoDB
    TxModule --> MongoDB
    BudgetModule --> MongoDB
    AlertEngine --> MongoDB

    Auth <-->|Token verification| Google
    AILayer -->|Structured prompt| Groq
```

---

## System Flow

End-to-end data flow for a typical session:

1. **Authentication** — The user signs in via Google. The backend verifies the ID token using Google's public keys, creates the user record if new, and issues a 7-day JWT stored in AsyncStorage.

2. **SMS Ingestion** — On Android, the `SmsReceiver` BroadcastReceiver intercepts incoming bank messages. `HdfcSmsParser` extracts amount, type, merchant, and timestamp via regex. The `SmsModule` React Native bridge emits an `onSmsTransaction` event to the JS layer.

3. **Transaction Storage** — The app posts the parsed transaction to `POST /transactions`. The Data Quality Layer maps the raw merchant to a canonical name and assigns a category. A SHA-256 hash of the SMS body prevents duplicate ingestion. The transaction store and dashboard store are refreshed immediately.

4. **Analytics** — The Analytics Engine aggregates current-month debit transactions to compute total spent, remaining budget, today's spend, and spending status. All date windows use UTC to avoid timezone drift.

5. **Prediction** — The Prediction Engine applies a 7-day rolling average (clamped to the start of the current month) to forecast end-of-month spend and assigns a risk level against the user's budget.

6. **AI Insight** — The AI Layer assembles a structured prompt from dashboard + prediction + top-3 category data and calls the Groq API. Responses are cached per financial fingerprint to avoid redundant LLM calls.

7. **Alert Engine** — A 30-minute cron job evaluates all users against four alert rules, applies per-type 6-hour cooldowns, and stores triggered alerts in MongoDB. The frontend displays a live unread badge on the Alerts tab.

8. **Intelligence Engine** — Computes week-over-week trends, detects anomalous transactions, identifies category overspend, and generates savings suggestions — all deterministically, with no ML dependencies.

9. **Frontend Rendering** — All data is fetched in parallel on mount and on pull-to-refresh. A 60-second client-side cache prevents excessive API calls during normal navigation.

---

## Spec-Driven Development

| Phase | Scope |
|---|---|
| Phase 1 | Transactions API + Google OAuth authentication |
| Phase 2 | Budget management + analytics dashboard |
| Phase 3 | Prediction engine (rolling average + risk scoring) |
| Phase 4 | AI insight layer (Groq integration + prompt design) |
| Phase 5 | Category intelligence (breakdown + top-5 ranking) |
| Phase 6 | Frontend — React Native (UI, navigation, state, animations) |
| Phase 7 | SMS ingestion — Android native (BroadcastReceiver + RN bridge) |
| Phase 8 | Merchant normalisation + auto-categorisation |
| Phase 9 | Proactive alert engine (cron scheduler + cooldown logic) |
| Phase 10 | Behavioural intelligence engine (trend + anomaly + savings) |

---

## Setup

### Prerequisites

- Node.js >= 18
- MongoDB Atlas cluster (or local MongoDB)
- Groq API key — [console.groq.com](https://console.groq.com)
- Google Cloud project with OAuth 2.0 credentials — [console.cloud.google.com](https://console.cloud.google.com)
- React Native environment (Android SDK, JDK 17, Android emulator or physical device)

---

### Backend

```bash
cd backend
npm install
```

Create `backend/.env` based on `backend/.env.example`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/avimoney
JWT_SECRET=your_jwt_secret_here
GOOGLE_CLIENT_ID=your_web_oauth_client_id_here
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama3-8b-8192
PORT=3000
```

Start the server:

```bash
# Development (watch mode)
npm run start:dev

# Production
npm run build && npm run start:prod
```

The API runs on `http://localhost:3000` by default.

---

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
# Android emulator — routes to host machine localhost
API_BASE_URL=http://10.0.2.2:3000

# Physical device — replace with your machine's local IP
# API_BASE_URL=http://192.168.x.x:3000

# Google OAuth Web Client ID (from Google Cloud Console)
GOOGLE_WEB_CLIENT_ID=your_web_client_id_here
```

Place your `google-services.json` (downloaded from Firebase / Google Cloud Console) at:

```
frontend/android/app/google-services.json
```

Run on Android:

```bash
# Start Metro bundler
npm start

# In a separate terminal
npm run android
```

---

### Google Sign-In Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. Create an **OAuth 2.0 Web Client ID** — used by the backend to verify ID tokens
3. Create an **Android OAuth Client** using your app's SHA-1 fingerprint:
   ```bash
   keytool -list -v -keystore frontend/android/app/debug.keystore \
     -alias androiddebugkey -storepass android -keypass android
   ```
4. Download `google-services.json` and place it at `frontend/android/app/google-services.json`
5. Set `GOOGLE_WEB_CLIENT_ID` in `frontend/.env`
6. Set `GOOGLE_CLIENT_ID` in `backend/.env` (same Web Client ID)

---

### SMS Ingestion (Android)

The SMS ingestion layer is implemented as an Android native module in Kotlin. `SmsReceiver` registers a `BroadcastReceiver` for `android.provider.Telephony.SMS_RECEIVED`, `HdfcSmsParser` extracts transaction data via regex, and `SmsModule` bridges the result to the React Native layer.

Required permissions (declared in `AndroidManifest.xml`, requested at runtime):

```xml
<uses-permission android:name="android.permission.RECEIVE_SMS" />
<uses-permission android:name="android.permission.READ_SMS" />
```

The app requests these permissions on first launch after authentication.

---

## API Reference

All endpoints except `POST /auth/google` require `Authorization: Bearer <JWT>`.

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/google` | Verify Google ID token, return JWT and user object |

### Transactions

| Method | Endpoint | Description |
|---|---|---|
| POST | `/transactions` | Create a transaction (manual or SMS-sourced) |
| GET | `/transactions` | List all transactions for the authenticated user |
| PUT | `/transactions/:id` | Update amount, merchant, or category |
| DELETE | `/transactions/:id` | Delete a transaction |

### Budget

| Method | Endpoint | Description |
|---|---|---|
| POST | `/budget` | Create or update monthly budget |
| GET | `/budget` | Get current budget with period dates |

### Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/analytics/dashboard` | Total spent, remaining, daily recommendation, today's spend, status |
| GET | `/analytics/prediction` | Predicted monthly spend, average daily spend, risk score, risk level |
| GET | `/analytics/categories` | Category breakdown with amounts and percentages, top categories |

### AI

| Method | Endpoint | Description |
|---|---|---|
| GET | `/ai/insights` | LLM-generated financial advice based on current financial state |

### Alerts

| Method | Endpoint | Description |
|---|---|---|
| GET | `/alerts` | Retrieve all alerts for the authenticated user |
| PATCH | `/alerts/:id/read` | Mark an alert as read |

### Intelligence

| Method | Endpoint | Description |
|---|---|---|
| GET | `/intelligence` | Behavioural insights: trends, anomalies, savings suggestions, weekly summary |

---

## Screens

**Login** — Google Sign-In entry point. Handles ID token exchange with the backend and persists the JWT to AsyncStorage.

**Home** — Primary dashboard. Displays the spending summary card (remaining budget, total spent, progress bar), prediction card with risk level, AI insight card, and top 3 spending categories. Prompts the user to set a budget if none exists.

**Transactions** — Full transaction list sorted by timestamp descending. Floating action button opens the add transaction modal. Long-press any row to edit or delete. Supports pull-to-refresh and empty/error states.

**Insights** — Full category breakdown with total monthly spend. Each category shows amount and percentage share as a visual bar, sorted by spend descending. Behavioural insights section below shows trend analysis, anomaly detection, and savings suggestions from the Intelligence Engine.

**Alerts** — Chronological list of proactive alerts. Unread alerts are visually highlighted with a severity-coloured accent. Tap a row to mark it read. "Mark all read" button clears the unread count. Live badge on the tab bar reflects unread count.

**Settings** — User profile display (name, email, avatar initial), monthly budget input with save, and sign-out.

---

## Data Models

**User** — `email`, `name`, `oauthProvider`

**Transaction** — `userId`, `amount`, `merchant`, `rawMerchant`, `category`, `type` (debit/credit), `source` (sms/manual), `timestamp`, `smsHash`

**Budget** — `userId`, `amount`, `startDate`, `endDate`

**Alert** — `userId`, `type`, `message`, `severity` (LOW/MEDIUM/HIGH), `isRead`, `createdAt`

**MerchantMapping** — `rawPatterns[]`, `normalizedName`, `category`

---

## Running Tests

```bash
# Backend unit tests
cd backend
npm run test

# Backend test coverage
npm run test:cov
```

The analytics service has a full unit test suite covering 7 scenarios including edge cases (end-of-month clamping, zero-budget guard, credit-only transactions).

```bash
# Frontend tests (Jest + React Native Testing Library)
cd frontend
npm test
```

Covers stores, services, components, screens, and navigation — 211 tests total.

---

## Future Improvements

- iOS support (SMS ingestion is Android-only due to platform restrictions; a manual CSV import flow could serve iOS users)
- Push notifications for real-time alert delivery
- Multi-currency support
- Export to CSV / PDF
- Recurring transaction detection
- Historical month-over-month comparison charts
- Offline mode with sync queue
- Configurable alert thresholds per user
- Support for additional bank SMS formats beyond HDFC

---

## License

MIT
