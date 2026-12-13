# AdPulse AI (أد بالس) — Multi-Tenant Ad Campaign & Real-Time Analytics Platform

**A portfolio-grade AdTech platform for managing campaigns, understanding cross-channel performance, and turning live advertising signals into actionable decisions.**

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

## Overview

AdPulse AI brings campaign operations and performance signals from **Meta, Google, and TikTok** into a tenant-scoped workspace. Marketers can review spend, impressions, clicks, conversions, **CTR**, and **ROAS**, manage campaign status, and receive AI-generated recommendations intended to help identify budget opportunities and anomalies.

The product is designed around a common AdTech problem: platform data is fragmented, metrics are hard to compare consistently, and optimization decisions often arrive too late. AdPulse AI provides a unified campaign view, a live-event foundation, and an Arabic-first analytics experience.

> **Current integration status:** The Next.js frontend still uses an in-memory mock service and is not connected to the API. The Express API now has Supabase Auth login/demo/logout, JWT-cookie verification, workspace ownership checks, campaign routes, SSE, and Gemini insights. The simulator still emits in-process events without persisting them, Gemini is not token-streamed, and provider connectors are not implemented.

## Product and business value

- **One view across ad platforms:** Organize Meta, Google, and TikTok campaigns under client workspaces.
- **Faster performance decisions:** Surface spend, CTR, ROAS, and engagement signals in a dashboard and campaign table.
- **Live operations foundation:** Stream simulator events for a near-real-time activity feed and cache updates.
- **Actionable optimization:** Provide an AI endpoint and analyst UI for concise campaign recommendations.
- **Arabic-first usability:** Present the product in RTL with Arabic-friendly typography, financial formatting, and an enterprise dark theme.

CTR and ROAS are standard performance measures:

- `CTR = clicks / impressions`
- `ROAS = attributed revenue / ad spend`

## Architecture

```text
┌─────────────────────────────────────┐
│ apps/web — Next.js App Router       │
│ Arabic RTL UI · Zustand · React Query│
│ Current data source: mockAdService  │
└───────────────────┬─────────────────┘
                    │ planned live integration: REST + EventSource (SSE)
┌───────────────────▼─────────────────┐
│ apps/api — Express + TypeScript     │
│ Zod validation · REST · SSE         │
├───────────────────┬─────────────────┤
│ Prisma ORM        │ Gemini endpoint │
└──────────┬────────┴─────────────────┘
           │
┌──────────▼───────────┐    ┌────────────────────────┐
│ PostgreSQL           │    │ EventEmitter traffic   │
│ Workspace/Campaign/  │    │ simulator (demo data)  │
│ AdMetric             │    └────────────────────────┘
└──────────────────────┘
```

### Monorepo structure

The repository uses **npm Workspaces** (`apps/*`) to share one lockfile and root-level development scripts.

```text
adpulse-ai/
├── apps/
│   ├── web/
│   │   └── src/
│   │       ├── app/                 # App Router pages: dashboard, login, campaigns,
│   │       │                        # AI insights, and reports
│   │       ├── components/          # Shared shell, charts, tables, and modal UI
│   │       ├── hooks/               # React Query hooks and live mock stream
│   │       ├── services/            # Mock REST/SSE-compatible service
│   │       ├── stores/              # Zustand workspace and filter state
│   │       └── types/
│   └── api/
│       ├── prisma/                  # PostgreSQL schema and seed
│       └── src/
│           ├── modules/             # Campaign, AI, and stream routes
│           ├── middlewares/         # Validation and error handling
│           └── workers/             # EventEmitter traffic simulator
├── design/                          # UI design tokens and RTL guidance
├── docs/                            # Architecture and API contracts
├── package.json                     # npm workspaces and shared scripts
└── package-lock.json
```

### Key architectural decisions

#### Client state and server state

- **Zustand** owns browser-local state such as the active workspace, date/platform filters, and modal visibility.
- **TanStack React Query** owns campaign data and cache lifecycle. Query keys include the workspace and platform filter; mutations update or invalidate the relevant cache.
- The frontend currently points those hooks at `mockAdService`. The service boundary is intended to make replacing the mock with HTTP calls a focused integration change.

#### Real-time pipeline

- The API simulator emits demo traffic events through Node.js `EventEmitter`; the Express stream endpoint exposes them as **Server-Sent Events (SSE)**.
- The frontend mock service also simulates periodic events for the UI and updates cached campaign metrics without a reload.
- The current web UI does **not** yet consume the API's SSE endpoint. Replace the simulator with provider webhooks or a durable event pipeline before production use.

#### Rendering and freshness

The web project uses the Next.js App Router and client components for interactive filters, charts, and live-state demos. The current mock-backed routes can be prerendered; authenticated server rendering and live API streaming are not yet wired into the frontend.

As the live integration is added:

- Use request-aware **SSR/dynamic rendering** for tenant-protected views that need fresh data.
- Use React Suspense boundaries and **streaming** for independent, slower analytics widgets.
- Apply **ISR/revalidation** only to suitable historical report snapshots or non-sensitive content. Private tenant analytics must not be shared through a static cache without tenant-aware cache keys and authorization.

#### Data model and tenant boundaries

Prisma models `Workspace`, `Campaign`, and time-stamped `AdMetric` records. `Workspace.ownerId` stores the authenticated Supabase Auth user ID; API middleware checks ownership before workspace-scoped reads and writes. The client-supplied `workspaceId` selects a tenant but is not proof of authorization.

#### AI insights

The API reads `GEMINI_API_KEY` on the server and requests campaign insights from Gemini. The current API endpoint returns a completed response; token-by-token Gemini streaming is a roadmap item. Keep credentials server-side and treat generated recommendations as advisory.

#### UI/UX design system

The interface is Arabic-first with strict RTL layout, Cairo typography, and a dark enterprise palette: canvas `#09090B`, surfaces `#121216`, borders `#27272A`, Indigo primary `#6366F1`, Violet AI accent `#8B5CF6`, Emerald live state `#10B981`, and Amber paused state `#F59E0B`.

**Figma design file:** [AdPulse AI — RTL Analytics Dashboard](https://www.figma.com/design/FCgJmlwFwPAyySw3qq6OpO/AdPulse-AI-%E2%80%94-RTL-Analytics-Dashboard?node-id=1-2&m=dev)

## Technology stack

| Area | Technologies |
| --- | --- |
| Web application | Next.js App Router, React, TypeScript |
| Styling and UI | Tailwind CSS, Lucide React, Cairo |
| Client state | Zustand |
| Server/cache state | TanStack React Query |
| API | Node.js, Express, TypeScript |
| Validation | Zod |
| Database access | PostgreSQL, Prisma ORM |
| Live transport | Server-Sent Events (SSE), Node.js `EventEmitter` simulator |
| AI | Google Gemini API (`@google/generative-ai`) |

## Getting started

### Prerequisites

- Node.js 20.9 or later
- npm 10 or later
- PostgreSQL 15 or later for the API
- A Gemini API key only if you want to enable the API insights endpoint

### 1. Install dependencies

Run from the repository root:

```bash
npm install
```

### 2. Configure the API environment

Copy the example file:

```powershell
Copy-Item apps\api\.env.example apps\api\.env
```

On macOS/Linux:

```bash
cp apps/api/.env.example apps/api/.env
```

Update `apps/api/.env` with the Supabase session-pooler PostgreSQL URI, project URL, publishable key, server-only secret key, and JWKS URL. Use `SUPABASE_JWT_SECRET` only if the project uses HS256 signing. Keep `SUPABASE_SECRET_KEY`, the database password, and any JWT secret out of the web app and source control. The local `.env.example` shows the variable names.

```dotenv
PORT=4000
DATABASE_URL="postgresql://postgres.<PROJECT_REF>:<DB_PASSWORD>@<POOLER_HOST>:5432/postgres?sslmode=require"
SUPABASE_URL="https://<PROJECT_REF>.supabase.co"
SUPABASE_PUBLISHABLE_KEY=""
SUPABASE_SECRET_KEY=""
SUPABASE_JWKS_URL="https://<PROJECT_REF>.supabase.co/auth/v1/.well-known/jwks.json"
SUPABASE_DEMO_EMAIL="demo@adpulse.local"
SUPABASE_DEMO_USER_ID=""
DEMO_MODE_ENABLED=false
GEMINI_API_KEY=""
WEB_ORIGIN="http://localhost:3000"
```

Never commit `.env` files or real credentials. The web demo does not require the API or database to render its mock data.

### 3. Generate Prisma Client and prepare the local database

For a new Supabase project, run:

```bash
npm run db:generate
npm run db:push
```

`db:push` is intended for initial local prototyping. Use reviewed Prisma migrations for shared environments and production. Once the API is running, `POST /api/auth/demo` creates the demo Supabase session, owned workspace, and sample campaigns automatically.

### 4. Start the API and web app

Open two terminals at the repository root:

```bash
npm run dev:api
```

```bash
npm run dev:web
```

- Web app: `http://localhost:3000`
- API health check: `http://localhost:4000/health`

### Useful root scripts

| Command | Purpose |
| --- | --- |
| `npm run dev:web` | Start the Next.js development server |
| `npm run dev:api` | Start the Express API in watch mode |
| `npm run build:web` | Build the web application |
| `npm run build:api` | Type-check and compile the API to `apps/api/dist` |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Push the Prisma schema to the configured local database |
| `npm run db:migrate` | Create/apply a development migration |
| `npm run db:seed` | Seed demo data for `SUPABASE_DEMO_USER_ID` (Demo Mode seeds automatically) |
| `npm run typecheck --workspace=@adpulse/web` | Type-check the web workspace |

## API surface

The API listens on port `4000` by default:

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | HTTP service health (does not verify database readiness) |
| `POST /api/auth/login` | Sign in through Supabase Auth and set HTTP-only cookies |
| `POST /api/auth/demo` | Create a rate-limited reviewer demo session |
| `POST /api/auth/logout` | Clear the session cookies |
| `GET /api/auth/me` | Return the authenticated Supabase user |
| `GET /api/workspaces` | List workspaces owned by the authenticated user |
| `GET /api/campaigns?workspaceId=<id>` | List campaigns for a workspace |
| `POST /api/campaigns` | Create a campaign |
| `GET /api/campaigns/:id` | Read a campaign |
| `PATCH /api/campaigns/:id` | Update a campaign |
| `DELETE /api/campaigns/:id` | Delete a campaign |
| `POST /api/ai/insights` | Request Gemini-generated insights |
| `GET /api/stream?workspaceId=<id>` | Subscribe to simulator events over SSE |

See [API specifications](docs/api-specs.md) for request shapes and response codes, and [Architecture](docs/architecture.md) for tenant and caching boundaries.

## Roadmap

### Current milestone

- npm Workspaces monorepo scaffold
- Figma RTL design system and design-token documentation
- Interactive Next.js Arabic RTL frontend with mock campaigns, filters, charts, reports, and simulated live metrics
- Supabase PostgreSQL connection and Prisma schema with workspace ownership
- Supabase Auth cookie sessions, reviewer Demo Mode, tenant guards, and protected campaign/workspace routes
- Express SSE simulator and Gemini insights endpoint (both authenticated and workspace-scoped)

### Upcoming

- Connect the web app to live PostgreSQL-backed API routes
- Persist simulator/provider events as AdMetric rows and connect the web app to SSE
- Add Gemini token streaming and usage/error handling
- Connect Meta, Google, and TikTok adapters and add integration-level observability

## License

No license is currently included. All rights are reserved unless a license is added to this repository.
