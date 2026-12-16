# PocketLedger

A personal finance dashboard built with React 18, Vite and Tailwind CSS v4. Fully client-side: no backend, no accounts, data stays in your browser.

## Features

- Six-month income vs expense trend chart (Recharts)
- Category breakdown donut for the selected month
- Month selector with live stat cards: income, expenses, net saved, top spend
- Search and category filter across transactions
- Add transactions through a validated modal, persisted to localStorage
- Currency setting (gear icon in the header): INR, USD, EUR, GBP, AED, SGD, AUD, CAD, JPY. Amounts stay as entered; only the symbol and grouping change
- Light/dark theme toggle, fully responsive layout

## Tech stack

React 18 - Vite - Tailwind CSS v4 - Recharts

## Run it locally

You need Node 18 or newer.

```bash
npm install
npm run dev        # dev server at http://localhost:5173
```

Production build:

```bash
npm run build      # outputs static files to dist/
npm run preview    # serves the build at http://localhost:4173
```

The contents of `dist/` are enough to host the app on any static host (Vercel, Netlify, GitHub Pages, an S3 bucket).

## How data is stored

Everything lives in the browser's localStorage:

- `pocketledger.transactions` - all transactions
- `pocketledger.theme` - light or dark
- `pocketledger.currency` - display currency

Clearing site data resets the app to its seed transactions. There is no server-side storage and no sync between browsers or with the mobile app; a shared backend (Supabase or a small API) would be the next step.

## Project structure

```
src/
  App.jsx                     # layout, header, currency + theme state
  hooks/useTransactions.js    # transaction state synced to localStorage
  data/seed.js                # categories and deterministic seed transactions
  utils/format.js             # money() formatting, active currency
  utils/currencies.js         # supported currencies
  utils/dates.js              # month keys and labels
  components/                 # StatCards, MonthlyTrend, CategoryBreakdown, TransactionsPanel, AddTransactionModal
```
