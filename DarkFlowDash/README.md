# DarkFlowDash - Trade Setup Scanner

Full-stack trading scanner with dual Swing/Invest grades, market cap filtering, and 7 institutional signal filters.

## What's Included

### Frontend
- `Dashboard.tsx` - Main scanner (30 stocks, dual grades, 7 signals, 6 presets, market cap filter)
- `Navigation.tsx` - Responsive nav with mobile hamburger menu
- `Login.tsx` - Sign in / Create account
- `Member.tsx` - Subscription + indicator access
- `Hero.tsx` / `Features.tsx` / `Pricing.tsx` / `Footer.tsx` - Landing page
- `ParticleGlobe.tsx` - Three.js particle globe effect
- `useAuth.ts` - Authentication hook
- `trpc.tsx` - tRPC client provider

### Backend
- `boot.ts` - Hono server (API + static files + SPA fallback)
- `router.ts` - tRPC router combining all endpoints
- `local-auth-router.ts` - Username/password auth with JWT
- `stripe-router.ts` - Stripe checkout + billing portal + webhook
- `indicators-router.ts` - Indicator access control
- `middleware.ts` - Auth procedures (public, authed, admin)
- `context.ts` - Request context builder
- `queries/` - Database operations (users, subscriptions, indicators, connection)
- `lib/` - Framework utilities (env, cookies, http, vite static serving)
- `kimi/` - OAuth 2.0 integration

### Database
- `schema.ts` - 3 tables: users, subscriptions, indicators
- `seed.ts` - Seeds 8 indicators with placeholder TradingView URLs
- `connection.ts` - SQLite (better-sqlite3) via Drizzle ORM

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your Stripe keys and APP_SECRET

# 3. Initialize database
npm run db:push
npx tsx db/seed.ts

# 4. Dev mode
npm run dev

# 5. Production
npm run build
npm start
```

## Environment Variables

| Variable | Required | Source |
|----------|----------|--------|
| `APP_SECRET` | Yes | `openssl rand -hex 32` |
| `STRIPE_SECRET_KEY` | Yes | Stripe Dashboard → API Keys |
| `STRIPE_SCALPER_PRICE_ID` | Yes | Stripe Dashboard → Products |
| `STRIPE_WHALE_PRICE_ID` | Yes | Stripe Dashboard → Products |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe Dashboard → Webhooks |
| `VITE_APP_ID` | Optional | Kimi portal (for OAuth) |
| `VITE_KIMI_AUTH_URL` | Optional | Kimi portal (for OAuth) |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page (scanner-first) |
| `/dashboard` | Trade Setup Scanner (the main product) |
| `/login` | Sign in / Create account |
| `/member` | Subscription management + indicator access |

## Connect Live Data

The scanner currently uses 30 hardcoded stocks. To connect real market data:

1. Replace the `STOCK_DATA` array in `Dashboard.tsx` with API calls to your data provider (Polygon.io, Alpaca, IEX Cloud, etc.)
2. Or create a tRPC router that fetches from your data source and returns the same `StockData` shape
3. The scoring system (`calcSwing`, `calcInvest`) can remain the same — just feed it real signal data

## Deploy to Railway

```bash
git init
git add .
git commit -m "DarkFlowDash v1"
git remote add origin https://github.com/YOUR_USERNAME/DarkFlowDash.git
git push -u origin main
```

Then go to railway.app → New Project → Deploy from GitHub repo.
