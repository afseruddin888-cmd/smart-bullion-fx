# SMART BULLION FX

React + TypeScript + Vite frontend with an Express API for educational market analysis and virtual-only demo features.

## Current project facts

- Frontend: React 19, TypeScript, Vite 8.
- Chart: `lightweight-charts` 5.x.
- Backend: Express 4, started by `server.ts`.
- Market API routes: `/api/health`, `/api/market/quotes`, `/api/market/candles`, `/api/news`, `/api/calendar`.
- Crypto candles may use Binance public market endpoints. Gold/Forex values are simulated in the current server implementation and must not be described as live prices.
- No persistent user database or authentication integration is present in this source snapshot.

## Run locally (Windows 11 / macOS / Linux)

Requirements: Node.js 22 LTS and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Production build and local production server:

```bash
npm run build
npm start
```

Health check: `http://localhost:3000/api/health`.

## Free deployment option: Render Free Web Service

This project currently includes an Express backend. Deploying only the `dist` folder to a static host will break the `/api/*` requests. The included `render.yaml` configures a single Node web service so the Express API and built frontend are served from the same origin.

1. Create a GitHub repository and keep it **Private** initially.
2. Push this project to that repository. Do not commit `.env`, API keys, passwords, or service-role keys.
3. Create a Render account and connect the private repository.
4. Render should detect `render.yaml`; select the `smart-bullion-fx` web service and deploy.
5. Render provides a free `onrender.com` subdomain; no custom domain purchase is required.
6. Check `https://YOUR-SERVICE.onrender.com/api/health` and then open the site URL.

Free hosting limitations: free services can sleep after inactivity, have finite monthly usage/build limits, and may take time to wake. Availability and free-plan terms can change. Do not use this as a guarantee of uninterrupted production service.

## Before inviting public users

- Add a persistent database and authentication; neither is implemented in this source snapshot.
- Add server-side authorization and validation for user-generated content and demo-account state.
- Review all market-data provider display/redistribution terms. Do not publish simulated XAUUSD/Forex prices as live data.
- Add rate limiting, abuse controls, backups, privacy policy, terms, and financial-risk disclaimer.
- Test mobile layout, chart interactions, API failure states, and load limits.

## Environment variables

See `.env.example`. Never put private API credentials in frontend `VITE_*` variables. Only add server-side secrets through the hosting provider's secret/environment settings after the relevant integration is implemented.

## Important product boundary

SMART BULLION FX is an educational analysis and virtual demo platform only. This project must not connect to a broker or place real-money orders.


## Gold / Forex market-data provider (optional)

The server now includes an optional Twelve Data adapter for XAUUSD, XAGUSD and the supported major FX pairs. Binance remains the source for supported crypto pairs. Gold/Forex stays clearly marked as simulated unless the Twelve Data adapter is configured and the account is licensed for public display.

1. Create a Twelve Data account and check the current plan, instrument coverage, API limits, and written redistribution/public-display permission for a public website.
2. Put the key in the server environment only (`TWELVE_DATA_API_KEY`). Do not put it in React/Vite client variables and do not commit `.env`.
3. Set `TWELVE_DATA_PUBLIC_DISPLAY_LICENSED=true` only after the provider confirms in writing that your plan permits displaying and redistributing this market data to website visitors.
4. Restart the server. Check `/api/market/data-status`, then inspect each instrument's `Real` / `Simulated` label.

**Important:** Twelve Data's free Basic plan is described as internal/non-display use; it is not a permission to publish its feed to all website visitors. Forex redistribution may require a separate licensing agreement. Do not enable public display using a personal/free key without the required permission. API key + license are not included in this ZIP. Provider data may also be delayed or unavailable for certain symbols/timeframes; in that case the app falls back to clearly labeled simulated data.

Supported Twelve Data chart intervals in this adapter: 1m, 5m, 15m, 30m, 1h, 2h, 4h, 1d, 1w, 1M. Other chart intervals continue to use the existing simulated fallback until mapped to a licensed provider interval.
