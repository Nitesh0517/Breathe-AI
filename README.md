# BreatheWise AI — Urban Air Quality & Lifestyle Assistant

> **Tagline:** Breathe Smarter. Live Healthier. Build a Cleaner Tomorrow.  
> **Hackathon Track:** Hack2Skill Virtual PromptWars – Challenge 6: **Urban Air Quality Assistant**

---

## 1. Problem Statement

Winter smog and urban air pollution disproportionately disrupt families, students, commuters, and older adults. Traditional AQI dashboards stop at raw numbers—leaving residents unsure whether it is safe to jog, open windows, cycle to work, or send children outside to play.

**BreatheWise AI** solves this gap by transforming real-time air quality measurements and hourly forecasts into clear, personalized everyday decisions, indoor protection strategies, and low-emission mobility alternatives.

---

## 2. Project Overview

BreatheWise AI is a full-stack React + Express + TypeScript web application featuring a **Vibrant Eco-Tech** interface powered by **Open-Meteo** atmospheric APIs, a deterministic **Smart Decision Engine**, and **Google Gemini** (`@google/genai`) structured AI reasoning.

- **Default Demonstration City:** Kolkata, West Bengal, India (plus worldwide city search).
- **Explicit Air Quality Standard:** All readings and thresholds strictly use the **US EPA US AQI (0–500)** scale and never mix US AQI with Indian CPCB AQI.
- **Resilient & Honest Data Policy:** Never fabricates random AQI readings when an API fails; provides explicit missing-value labels (`Unavailable` / `No Reading`), retry controls, and a clearly marked **Demonstration Mode**.

---

## 3. Why BreatheWise AI?

| Traditional AQI Dashboards | BreatheWise AI |
| --- | --- |
| Shows raw numbers without context | Translates US AQI & pollutants into daily actions |
| Plots incompatible units together | Uses a dual-axis forecast chart (`US AQI` vs `PM2.5 µg/m³`) |
| Generic one-size-fits-all alerts | Tailored by age group, lifestyle, activities & travel mode |
| Siloed from climate habits | Connects personal protection to low-emission commuting |
| Breaks or guesses when APIs fail | Transparent fallback Decision Engine & Demonstration Mode |

---

## 4. Main Features

1. **Vibrant Eco-Tech Landing Page** — Gradient atmospheric hero, live animated US AQI preview card, city search entry, workflow overview, and light/dark mode.
2. **Privacy-First Onboarding** — Captures location, age group (`Child`, `Adult`, `Senior`), lifestyle, daily activities, concerns, and preferred travel—stored in browser `localStorage` with zero medical history required.
3. **Main Air Quality Dashboard** —
   - Spectrum-backed **0–500 US EPA AQI Gauge** with pulsing indicator, category pill, health advisory, last-updated timestamp, and accessible 6-band scale legend.
   - **Critical Pollution Alert Banner** automatically highlighted when `US AQI > 150`.
   - **AI-Guided Daily Summary & Insights** showing current conditions, dominant pollutant + concentration, best outdoor window, indoor ventilation guidance, and the **Top 3 Recommendations** with *why they matter* and *indoor alternatives*.
   - **6 Color-Coded Pollutant Cards** (`PM2.5`, `PM10`, `CO`, `NO₂`, `SO₂`, `O₃`) with individual icons and accessible text status badges (`Within Range`, `Elevated`, `High`, `No Reading`).
   - **Dual-Axis 24-Hour Forecast Chart** plotting `US AQI` on the left axis and `PM2.5 (µg/m³)` on the right axis, with a current-time `"Now"` marker, forecast period window, and Open-Meteo attribution.
4. **AI Air Quality Assistant (`POST /api/assistant`)** — Chat-inspired assistant with persistent conversation history, typing indicator, colorful quick-prompt chips, per-error **Retry** controls, and structured 7-section responses powered by Google Gemini (with automatic rule-based fallback).
5. **Smart Daily Planner** — Color-coded Morning, Afternoon, and Evening timeline routines with animated progress bar, **why** explanations, indoor alternatives, and completion tracking.
6. **Indoor Air Quality Guide** — Dynamic window-ventilation status, true HEPA purifier guidance, kitchen exhaust, smoke/dust control, and **Indoor Plants: Myths vs. Scientific Evidence**.
7. **Green Mobility Advisor** — Compares 6 transport options (`Public transport`, `Walking`, `Cycling`, `Carpooling`, `Electric mobility`, `Conventional private vehicles`) with transparent reference emission factors.
8. **Family Protection Mode** — Age-tailored educational precautions for children, adults, and senior citizens with clear medical disclaimers.
9. **Environmental Impact Tracker** — Tracks completed clean-air habits, public transit/carpool trips, weekly Recharts progress bar chart, and transparent awareness score (`0–100`).
10. **Global City Search & Favorites** — Live Open-Meteo Geocoding search suggestions, client-side TTL caching (with manual force-refresh), and favorite cities persisted locally.

---

## 5. Technology Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui-inspired accessible primitives, Framer Motion, Lucide React, Recharts, React Router.
- **Backend:** Node.js, Express.js, TypeScript, Zod, Helmet, CORS, `express-rate-limit`.
- **AI:** Google Gemini API (`@google/genai`, server-side only) + Rule-Based Decision Engine fallback.
- **External APIs:** Open-Meteo Air Quality API & Open-Meteo Geocoding API.
- **Testing:** Vitest, Supertest, React Testing Library, jsdom.
- **Deployment:** Render (single-service Node + static Vite bundle via `render.yaml`).

---

## 6. Architecture

```text
breathewise-ai/
├── client/
│   ├── src/
│   │   ├── components/       # Logo, AqiGauge, CitySearchModal, UI primitives
│   │   ├── context/          # AppContext (LocalStorage, API sync, theme, toasts)
│   │   ├── layouts/          # Responsive DashboardLayout (sidebar + drawer + header)
│   │   ├── lib/              # Formatting & class utilities
│   │   ├── pages/            # Landing, Onboarding, Dashboard, Assistant, Planner, Indoor, Mobility, Family, Impact
│   │   ├── services/         # Typed backend API client with TTL memory cache
│   │   ├── types/            # Shared TypeScript contracts
│   │   ├── utils/            # US EPA AQI visual mapping & scale bands
│   │   └── tests/            # Vitest + React Testing Library suite
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/           # Environment loader (server/.env and root .env)
│   │   ├── middleware/       # Helmet, CORS, rate limiters, Zod validation
│   │   ├── routes/           # /api/health, /api/cities, /api/air-quality, /api/decisions, /api/assistant
│   │   ├── services/         # openMeteoService, decisionEngine, geminiService
│   │   ├── utils/            # US AQI classifier, dominant pollutant, TTL cache
│   │   ├── types/            # Server TypeScript definitions
│   │   └── tests/            # Vitest + Supertest API & Decision Engine tests
│   ├── .env.example
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
├── render.yaml
└── README.md
```

---

## 7. API Integrations

- **Open-Meteo Geocoding API** (`https://geocoding-api.open-meteo.com/v1/search`) — City autocomplete, coordinates, country/state metadata, cached for 30 minutes on the server and 10 minutes on the client.
- **Open-Meteo Air Quality API** (`https://air-quality-api.open-meteo.com/v1/air-quality`) — Current and 48-hour hourly forecast (`us_aqi`, `pm2_5`, `pm10`, `carbon_monoxide`, `nitrogen_dioxide`, `sulphur_dioxide`, `ozone`) with `timezone=auto`, 8.5s timeout, 5-minute server TTL cache, and 3-minute client cache (bypassed on explicit refresh).
- **Internal REST API:**
  - `GET /api/health` — Service & AI configuration status.
  - `GET /api/cities?q=...` — Validated city search proxy.
  - `GET /api/air-quality?lat=...&lon=...&name=...` — Live US AQI + hourly forecast + US AQI interpretation.
  - `GET /api/air-quality/demo` — Explicitly marked demonstration snapshot.
  - `POST /api/decisions` — Rule-based Decision Engine output.
  - `POST /api/assistant` — Gemini AI structured advice with transparent rule-based fallback.

---

## 8. AI Decision-Making Logic

BreatheWise AI separates deterministic environmental reasoning from generative explanation:

1. **Rule-Based Decision Engine (`server/src/services/decisionEngine.ts`):**
   - Classifies `us_aqi` strictly along US EPA US AQI bands (`Good 0–50`, `Moderate 51–100`, `Unhealthy for Sensitive Groups 101–150`, `Unhealthy 151–200`, `Very Unhealthy 201–300`, `Hazardous 301–500`).
   - Ranks dominant pollutants (`PM2.5`, `PM10`, `NO₂`, `O₃`, `SO₂`, `CO`) relative to reference thresholds.
   - Scans the next 18 hours of forecast data to locate the lowest-pollution 2-hour window and explicitly warns against strenuous outdoor exercise whenever projected US AQI remains unhealthy (`> 150`).
   - Evaluates user profile (`ageGroup`, `activities`, `preferredTravel`)—for example, pausing vigorous cycling or roadside runs when US AQI > 150 and suggesting enclosed transit or indoor alternatives.
2. **Google Gemini Integration (`server/src/services/geminiService.ts`):**
   - Uses `@google/genai` (`gemini-3-flash-preview` by default) with a strict `responseSchema` (`application/json`) so responses always return all 7 actionable sections.
   - Instructs the model never to fabricate missing pollutant values, never to make medical diagnoses, and never to claim ordinary houseplants purify hazardous smog.
   - Enforces an 18-second abort timeout and sanitized error handling, falling back seamlessly to `buildRuleBasedAssistantResponse()` whenever `GEMINI_API_KEY` is unconfigured or unavailable.

---

## 9. Installation & Local Setup

### Prerequisites
- Node.js `>= 20.0.0`
- npm `>= 10.0.0`

### Install Dependencies
```bash
git clone https://github.com/Nitesh0517/Breathe-AI.git
cd Breathe-AI
npm install
```

### Environment Configuration
Copy `.env.example` to `.env` in the repository root (or `server/.env.example` to `server/.env` — both are loaded automatically by `server/src/config/env.ts`):

```bash
cp .env.example .env
```

Variables in `.env` (paste your raw API key without quotes or `< >` brackets):
```env
PORT=5000
NODE_ENV=development
GEMINI_API_KEY=AIza_your_actual_gemini_api_key
GEMINI_MODEL=gemini-3-flash-preview
CLIENT_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=60
AI_RATE_LIMIT_MAX_REQUESTS=20
```

> **Note:** BreatheWise AI works out-of-the-box even without a `GEMINI_API_KEY` by using the built-in Rule-Based Decision Engine fallback.

### Run Locally (Development)
```bash
npm run dev
```
- Frontend Vite dev server: `http://localhost:5173`
- Backend Express API: `http://localhost:5000`

### Production Build & Start
```bash
npm run build
npm start
```

---

## 10. Testing Instructions

Run all backend and frontend automated tests:

```bash
npm test
```

Run individually:
```bash
npm run test:server   # 12 Vitest + Supertest tests (US AQI, Decision Engine, validation, Gemini SDK, fallback, Open-Meteo mapping, CORS)
npm run test:client   # 8 Vitest + React Testing Library tests (US AQI gauge/alerts, dual-axis chart, city search, onboarding, planner, assistant history/retry)
npm run lint          # TypeScript strict typecheck across server & client
```

---

## 11. Deployment (Render & Vercel)

### Option A: Single-Service Deployment on Render
The repository includes `render.yaml` configured for a single Render Web Service:
1. Push your repository to a public GitHub repository on a single `main` branch.
2. In Render, create a **New Blueprint** or **Web Service** pointing to the repository.
3. Build Command: `npm install --include=dev && npm run build`
4. Start Command: `npm start`
5. Health Check Path: `/api/health`
6. Add `GEMINI_API_KEY` in Render Environment Variables (and set `CLIENT_ORIGIN` if serving from a custom domain; same-origin asset and API requests work automatically).

### Option B: Full-Stack Deployment on Vercel (Zero-Config Root Import)
Root [vercel.json](./vercel.json) + [api/[...route].mjs](./api/[...route].mjs) allow importing `Nitesh0517/Breathe-AI` directly into Vercel without changing Root Directory:
1. Import `Nitesh0517/Breathe-AI` in Vercel (`https://vercel.com/new`).
2. Leave **Root Directory** at `./` (root `vercel.json` builds both `client/dist` and `server/dist`, serves the React SPA, and routes `/api/*` to Express).
3. Add Environment Variable `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-3-flash-preview`).
4. Click **Deploy** (or **Redeploy**).

*(Alternatively, you can still deploy `client` alone on Vercel with `VITE_API_BASE_URL` pointing to a separate Render backend.)*

---

## 12. Limitations & Assumptions

- **Educational Purpose Only:** BreatheWise AI does not provide medical diagnoses, clinical recommendations, or guaranteed health protection.
- **US AQI Scale Only:** Open-Meteo supplies `us_aqi` globally. Regional scales such as Indian CPCB AQI require 24-hour sub-index averaging over local station streams and are intentionally not mixed into US AQI displays.
- **Illustrative Mobility Estimates:** CO₂e avoided figures use reference average emission factors (`0.170 kg/km` solo car vs `0.055 kg/km` public transit and `0.085 kg/km` carpool) and represent self-reported estimates, not verified carbon offsets.

---

## 13. Security Practices

- `GEMINI_API_KEY` is read exclusively on the Node.js server and never bundled into client code.
- `helmet` configures Content Security Policy and secure HTTP headers.
- Dynamic same-origin + allowlisted `CLIENT_ORIGIN` CORS policy.
- Zod schemas validate all query parameters and JSON payloads with a `50kb` body limit.
- `express-rate-limit` protects `/api/*` (`60 req/min`) and `/api/assistant` (`20 req/min`).
- Control-character sanitization and bounded prompt length guard Gemini requests.
- Production error handler suppresses internal stack traces.

---

## 14. Future Improvements

- Multi-language support (Bengali, Hindi, Spanish) for broader family accessibility.
- Optional push/browser alerts when forecasted US AQI crosses user-selected thresholds.
- Saved household profiles for multi-generation households in one view.

---

## 15. Screenshots

> Add screenshots from your live deployment (`Landing Page`, `Dashboard`, `AI Assistant`, `Smart Daily Planner`, `Mobile View`) here before submitting.

---

## 16. API Attribution

- Air quality & atmospheric forecast data: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) (Copernicus Atmosphere Monitoring Service / CAMS).
- City geocoding: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api).
- Generative AI reasoning: [Google Gemini API](https://ai.google.dev/).
