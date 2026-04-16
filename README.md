# CRE Analytics Abacus

Commercial Real Estate (CRE) Growth Analytics platform built with Next.js, PostgreSQL + PostGIS, Prisma, and AI-assisted market insight workflows.

## Overview

CRE Analytics Abacus helps analysts and decision-makers monitor growth dynamics in Atlanta and Washington, DC across:

- Market momentum (CREMI trend)
- Pipeline and sector composition
- Geographic project distribution on interactive maps
- Growth pressure diagnostics (GPI)
- Region-to-region statistical benchmarking (Z-score normalization)
- AI-assisted exploratory Q&A

## Core Features (Phase 1 MVP)

- Executive Pulse dashboard with KPI cards and trend visuals
- Growth Deep-Dive analytics page (velocity, cumulative growth, density, delivery schedule)
- Learning Hub with AI chat and guided concept walkthroughs
- Leaflet-based geospatial map with timeline slider
- CSV/XLSX export endpoints for projects and CREMI datasets
- Runtime data source mode toggle (CSV fallback vs API mode)
- LLM cascade fallback strategy for resilient AI insights
- Feature-Sliced Design (FSD-inspired) code organization

## Tech Stack

- **Frontend / API**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui primitives, Framer Motion
- **Data Layer**: PostgreSQL + PostGIS, Prisma ORM
- **Charts / Maps**: Recharts, Leaflet
- **AI**: Abacus.AI chat completion API (model cascade)
- **Export**: `xlsx` for CSV/XLSX generation

## Repository Structure

```text
cre_analytics_abacus/
├── README.md
├── CHANGELOG.md
├── GITHUB_SSH_SETUP.md
└── nextjs_space/
    ├── app/                  # App Router pages + API routes
    ├── components/           # UI + dashboard components
    ├── lib/                  # Shared utilities, db client, metrics logic
    ├── prisma/               # Prisma schema
    ├── public/data/          # Seed/fallback datasets
    └── scripts/              # Seed + safety scripts
```

## Prerequisites

Install the following before setup:

- **Node.js**: v18.18+ (v20 LTS recommended)
- **Package manager**: npm, pnpm, or yarn
- **PostgreSQL**: v14+ (v15 recommended)
- **PostGIS extension** enabled on your PostgreSQL database
- **Git** for source control
- Required API credentials (see Environment Variables)

## Installation

1. Clone repository:
   ```bash
   git clone git@github.com:JKamgang/CRE_Analytics_Abacus.git
   cd CRE_Analytics_Abacus
   ```

2. Install dependencies:
   ```bash
   cd nextjs_space
   npm install
   ```

3. Copy environment template:
   ```bash
   cp .env.example .env
   ```

4. Continue with database setup below.

## Database Setup (PostgreSQL + PostGIS)

1. Create database and user (sample):
   ```sql
   CREATE USER cre_user WITH PASSWORD 'your_strong_password';
   CREATE DATABASE cre_analytics OWNER cre_user;
   \c cre_analytics
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```

2. Set `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL="postgresql://cre_user:your_strong_password@localhost:5432/cre_analytics?schema=public"
   ```

3. Generate Prisma client and push schema:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. Seed starter datasets:
   ```bash
   npx prisma db seed
   ```

## Environment Variables

Create `nextjs_space/.env` with at least:

```env
DATABASE_URL="postgresql://<user>:<password>@<host>:5432/<db>?schema=public"
ABACUSAI_API_KEY="<your_abacus_api_key>"
NEXTAUTH_URL="http://localhost:3000"
NEXT_DIST_DIR=".next"
# Optional in special build/deploy modes:
# NEXT_OUTPUT_MODE="standalone"
```

### Variable Notes

- `DATABASE_URL`: Prisma + API data access
- `ABACUSAI_API_KEY`: AI Insights endpoint authorization
- `NEXTAUTH_URL`: metadata base URL fallback
- `NEXT_DIST_DIR` / `NEXT_OUTPUT_MODE`: optional Next.js output tuning

## Run Locally

From `nextjs_space/`:

```bash
npm run dev
```

Then open: `http://localhost:3000`

## Deployment

### Option A: Vercel (recommended for Next.js)

1. Import the repository into Vercel
2. Configure environment variables from `.env`
3. Provision PostgreSQL (with PostGIS) and set `DATABASE_URL`
4. Run `prisma db push` + `prisma db seed` in deployment workflow
5. Deploy

### Option B: Self-hosted Node runtime

```bash
cd nextjs_space
npm ci
npm run build
npm run start
```

Use a process manager (PM2/systemd), reverse proxy (Nginx), TLS, and managed Postgres for production.

## Data Sources Documentation

### Phase 1 Source Modes

- **CSV mode (`csv`)**: reads seeded/fallback market data from `public/data/*.json`
- **API mode (`api`)**: keeps interface ready for external feed integration (toggle in UI)

### Included Datasets

- `public/data/atlanta-projects.json`
- `public/data/dc-projects.json`
- `public/data/cremi-index.json`

### Current Scope

- Regions: Atlanta, Washington DC
- Primary sectors: multifamily, office, industrial, retail, hotel, mixed-use
- Status categories: completed, under_construction, pipeline

## Architecture Overview (FSD)

Project follows an FSD-inspired separation for scalability:

- `app/` → routing, page composition, server handlers
- `app/api/*` → backend endpoints (kpi, projects, cremi, export, ai-insights, data-source)
- `components/dashboard/*` → domain UI modules and widgets
- `components/ui/*` → reusable UI primitives
- `lib/*` → shared utility logic (`db`, `z-score`, `growth-pressure`)
- `scripts/*` → operational scripts (seed/safe-seed)
- `prisma/*` → schema and generated data model bindings

This structure keeps domain behavior modular while preserving Next.js App Router conventions.

## Troubleshooting

### 1) Prisma / DB Connection Errors

- Verify PostgreSQL server is reachable
- Confirm credentials/host in `DATABASE_URL`
- Ensure DB exists and extension is installed:
  ```sql
  CREATE EXTENSION IF NOT EXISTS postgis;
  ```

### 2) Empty Dashboard Data

- Confirm DB schema was pushed: `npx prisma db push`
- Run seed script: `npx prisma db seed`
- Check API route responses (`/api/kpi`, `/api/projects`, `/api/cremi`)

### 3) AI Insights Not Responding

- Verify `ABACUSAI_API_KEY`
- Check server logs for model fallback errors
- Re-test with a shorter question to validate SSE path

### 4) Build/Runtime Issues

- Clear caches: remove `.next` and restart
- Reinstall modules: `rm -rf node_modules && npm install`
- Ensure Node.js version compatibility (18.18+)

## Roadmap

### Phase 2 (planned)

- Live market/API ingestion connectors
- Scenario simulation and forecasting panels
- Portfolio-level watchlists and custom alerts
- Enhanced geospatial overlays and corridor analytics

### Phase 3 (planned)

- Multi-market expansion beyond ATL/DC
- Role-based collaboration and annotations
- MLOps-backed predictive models and retraining workflows
- Enterprise governance/auditing and deeper integrations

## GitHub SSH Setup

Before your first push from a new machine, configure SSH keys:

- [GITHUB_SSH_SETUP.md](./GITHUB_SSH_SETUP.md)

## Useful Commands

```bash
# Dev
npm run dev

# Build + production start
npm run build
npm run start

# Lint
npm run lint

# Prisma
npx prisma generate
npx prisma db push
npx prisma db seed
```

## License

Internal MVP / private repository usage unless explicitly relicensed.
