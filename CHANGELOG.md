# Changelog

All notable changes to **CRE Analytics Abacus** are documented in this file.

## [1.0.0-phase1] - 2026-04-16

### Added

#### Platform Foundation
- Next.js 14 + TypeScript application scaffold with App Router
- Tailwind CSS + reusable UI component system
- Global layout, theme toggling, and dashboard shell

#### Data Layer
- PostgreSQL integration via Prisma ORM
- Prisma models for:
  - `Project`
  - `CremiIndex`
  - `AppSetting`
- Seed and safe-seed scripts for initial data provisioning
- CSV fallback datasets for Atlanta, DC, and CREMI trend history

#### Executive Pulse Dashboard
- KPI cards for total value, active pipeline, growth momentum, and Growth Pressure Index
- Sector distribution donut chart
- Delivery pipeline chart by year
- Region filtering (All / Atlanta / DC)
- Time slider with playback for temporal exploration
- Interactive Leaflet map with marker status coloring and project popups
- CREMI trend line chart
- Z-score comparison table

#### Growth Deep-Dive Dashboard
- Regional and sector filtering
- Pipeline velocity visualization
- Cumulative growth analysis
- Unit density by sector chart
- Delivery schedule table

#### Learning Hub
- AI chat panel with predefined quick prompts
- Concept tutorials for CREMI, GPI, Z-Score, and data source interpretation
- AI model cascade status display

#### API Endpoints
- `GET /api/projects` with region/sector/status/year filters
- `GET /api/kpi` with computed market metrics and normalization outputs
- `GET /api/cremi` for market index time series
- `GET|POST /api/data-source` for mode retrieval/toggle
- `POST /api/ai-insights` with LLM cascade streaming responses (SSE)
- `GET /api/export` for CSV/XLSX extraction

#### AI Capabilities
- Multi-model fallback cascade:
  - `gemini-2.5-flash`
  - `gpt-5.4-mini`
  - `meta-llama/Meta-Llama-3.1-8B-Instruct`
- Context-enriched prompt strategy based on live database summaries

#### Analytics Methods
- Growth Pressure Index calculation utilities
- Z-score standardization and percentile conversion for cross-region benchmarking

#### Developer Experience
- Initial Git repository setup for `main_Abacus` branch workflow
- Project-level documentation and setup guides (`README.md`, `GITHUB_SSH_SETUP.md`)
- Repository hygiene updates via `.gitignore` and environment template (`.env.example`)

### Notes
- This release corresponds to **Phase 1 MVP completion** and baseline repository preparation for collaborative development and manual GitHub push.
