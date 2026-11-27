# FraudLens — AI Financial Risk & Dispute Intelligence

**Detect. Prevent. Stay Safe.**

FraudLens is an educational, AI-assisted financial safety, risk intelligence, and merchant dispute-assistance web application. It serves both **individuals** learning to recognize transaction risks and social-engineering scams, and **merchants** organizing simulated chargeback evidence checklists, timelines, and factual response drafts.

---

## Problem Statement

Everyday consumers regularly encounter phishing SMS links, fake UPI collect/refund traps, and urgent impersonation calls. At the same time, small merchants face payment disputes without clear visibility into which fulfillment or communication records matter for each dispute reason. Existing tools are either opaque enterprise platforms or scattered static checklists.

## Solution

FraudLens unifies consumer financial safety and merchant dispute readiness in one calm, transparent web application powered by deterministic scoring rules, synthetic datasets, and server-side Gemini AI assistance.

---

## Screenshots

> Add screenshots of your local or deployed FraudLens views here before publishing on GitHub:
> - Overview Dashboard (`docs/overview.png`)
> - Transaction Risk Analyzer (`docs/analyzer.png`)
> - Scam Message Scanner & AI Fraud Detective (`docs/ai-tools.png`)
> - Dispute Desk & Evidence Checklist (`docs/dispute-desk.png`)
> - Fraud Pattern Lab & Merchant Insights (`docs/pattern-lab.png`)

---

## Features

1. **Overview Dashboard**
   - Dynamic summary cards (Transactions Analyzed, High-Risk Patterns Detected, Scam Messages Analyzed, Disputes Analyzed) clearly distinguishing demo baselines from user-performed analyses.
   - Weekly/Monthly synthetic + session transaction risk chart, Dispute Status summary breakdown, Quick Actions, Risk Status panel, and rotating Educational Security Insights.
2. **Transaction Risk Analyzer**
   - Transparent, configurable rule-based scoring engine (0–100) evaluating INR amount thresholds, late-night timing, new device, new location, 10-minute velocity, and unusual spending behavior.
   - Circular score gauge, factor-by-factor breakdown, demo transaction loader, and optional **Explain with AI**.
3. **Scam Message Scanner**
   - Server-side Gemini analysis returning scam likelihood, risk score, category, warning signs, suspicious phrases, manipulation tactics, safe actions, and things to avoid, plus 5 one-click presets.
4. **AI Fraud Detective**
   - Empathetic, beginner-friendly conversational safety assistant with 8 example scenarios and inline structured red-flag breakdown cards.
5. **Dispute Desk (Merchant Chargeback Assistant)**
   - Create, edit, search, and filter simulated disputes stored in `localStorage`.
   - Deterministic reason-code-style evidence checklist (`Product not received`, `Service not provided`, `Duplicate transaction`, `Credit not processed`, `Unauthorized transaction`, `Subscription-related dispute`, `Other`) with real-time completeness percentage and decision-support labels.
   - **Explain Evidence with AI** (strictly referencing user-entered evidence only) and **Draft Dispute Response** (editable factual draft with `[PLACEHOLDER]` markers for missing records, copy & regenerate controls).
   - Editable **Dispute Timeline** supporting custom events.
6. **Fraud Pattern Lab & Merchant Risk Insights**
   - 150 synthetic transactions filterable by risk tier, payment method, amount band, time window, and device status with 5 live charts and a detail modal.
   - Synthetic **Merchant Risk Insights** comparing sample merchants across transaction volume, synthetic dispute count, dispute ratio, and primary dispute reasons.
7. **Financial Safety Hub**
   - Ten expandable guides covering UPI, OTP, QR code, phishing, fake support, fake refunds, investment scams, fake jobs, identity theft, and remote-access scams, plus an emergency guide referencing India's National Cyber Crime Reporting Portal (`cybercrime.gov.in`) and helpline `1930`.
8. **History, Audit Trail & Settings**
   - Persistent `localStorage` History (Transactions, Scam Messages, Disputes, AI Detective) with search, filtering, sorting, inspection modal, and single/bulk delete.
   - Local append-style **Audit History** tracking significant actions with clear disclosure that browser storage is for educational demo inspection only.
   - Light/Dark theme toggle, configurable rule weights, demo data reset, and AI server status.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend Proxy:** Express (`server.ts`) with Vite dev middleware
- **AI SDK:** `@google/genai` (server-side only, `gemini-4-hydrogen`)
- **Persistence:** Browser `localStorage`

---

## Installation & Local Development

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Create a local `.env` file from `.env.example`:**
   ```bash
   cp .env.example .env
   ```

3. **Add your Gemini API key in `.env`:**
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Visit [http://localhost:3000](http://localhost:3000).

---

## Gemini API Setup & Environment Variables

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Optional for local tools; required for AI endpoints | Server-side API key used by `server/gemini.ts` for Scam Message Scanner, AI Fraud Detective, Transaction Explanation, Evidence Explanation, and Dispute Response Drafting. |
| `APP_URL` | Optional | Public URL where the application is deployed. |

When `GEMINI_API_KEY` is unset, all deterministic rule engines, Dispute Desk checklists, Fraud Pattern Lab, Safety Hub, History, and Audit Trail continue to function normally.

---

## Vercel Deployment

1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Start the production Express server:
   ```bash
   npm start
   ```
3. On **Vercel** or a Node hosting provider, configure `GEMINI_API_KEY` in Environment Variables (never commit `.env` or secrets to GitHub) and deploy with Node.js runtime pointing to `server.ts` (`npm start`) or expose the handlers from `server/gemini.ts` under `/api/*`.

---

## Limitations & Disclaimer

- **Educational & Decision-Support Simulation Only:** FraudLens does **not** connect to real bank accounts, card networks, UPI rails, or live payment processors.
- **No Guarantees:** Rule-based risk scores, evidence completeness percentages, and AI analyses are educational tools—not validated fraud probabilities, card-network rulings, or guarantees of dispute success.
- **Local Audit Trail:** The Application Audit Trail is stored in browser `localStorage` for demonstration and is not tamper-proof or legally compliant audit infrastructure.
