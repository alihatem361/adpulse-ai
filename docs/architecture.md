# Architecture

## System overview

AdPulse AI is organized as an npm-workspaces monorepo:

- `apps/web` is the Arabic-first Next.js App Router application. Its campaign screens currently use an in-memory mock service; they do not call the API yet.
- `apps/api` is the Express API and the only service that accesses PostgreSQL.
- Prisma provides typed database access to workspaces, campaigns, and time-series ad metrics.
- The API exposes Supabase Auth, tenant-scoped REST routes, a Gemini insights endpoint, and an authenticated SSE stream. The API and web app are runnable independently.

```text
Current web demo
Browser ──> Next.js UI ──> Zustand + TanStack Query ──> mockAdService
                                      └───────────────> simulated live cache events

API foundation (separate from current web data flow)
Express REST ──> Zod validation ──> Prisma ──> PostgreSQL
Express SSE  <── EventEmitter traffic simulator
Gemini insights endpoint ──> PostgreSQL campaign summary ──> Gemini API
```

The planned integration replaces the mock service with workspace-scoped HTTP requests and an `EventSource` subscription. API routes validate untrusted input with Zod before calling campaign services.

## Multi-tenant data model

Each `Workspace` owns its campaigns. Each `Campaign` belongs to exactly one workspace and has a platform and lifecycle status. `AdMetric` rows are time-stamped measurements for a campaign. The compound indexes support the main access paths: filtering campaigns by workspace and status, and reading a campaign's metrics chronologically.

Every tenant-scoped API query must include the authenticated workspace scope. The API verifies Supabase access JWTs from HTTP-only cookies and checks that the requested workspace's `ownerId` matches the authenticated Supabase user ID. A client-supplied workspace ID is a selector, not proof of authorization. Shared workspaces will require a membership model in addition to the current owner-only rule.

## Client state vs. server state

### Client state — Zustand

Zustand stores ephemeral UI state that belongs to the browser: the selected workspace, date/platform filters, and modal visibility. It is not a source of truth for persisted campaign records.

### Server state — TanStack Query

TanStack Query manages campaign data, cache lifecycle, and optimistic mutations. In the current web app those queries read from `mockAdService`; after API integration they should use the Express endpoints. Query keys include the workspace ID so one tenant's cached data cannot appear in another workspace after a switch. Mutations invalidate or update only the affected workspace's campaign queries.

### Live updates — SSE

The API endpoint `/api/stream?workspaceId=...` responds with `text/event-stream`, sends a `connected` event, then publishes matching workspace traffic events from a Node.js `EventEmitter`. The endpoint verifies the Supabase session and workspace ownership. The current frontend does not open this stream: its mock service emits local events and updates the React Query cache directly.

When integrated, the web client can use `EventSource` to update a live feed and invalidate or optimistically update relevant TanStack Query caches. SSE is unidirectional; client actions continue to use normal HTTP requests. The API simulator emits sample activity every few seconds for local development. Replace it with a queue or provider webhook consumer for production. The API removes event listeners and heartbeat timers when a client disconnects.

## Next.js rendering strategy

- **Current behavior:** App Router routes are prerenderable, and interactive filters, charts, workspace switching, and mock live updates run on the client.
- **SSR / dynamic rendering:** Use for workspace pages that need request-specific authorization or fresh campaign data. Keep secrets and database access on the API/server side.
- **Streaming:** Add React Suspense boundaries to stream independent live API sections as their data resolves; show skeletons for slower analytics panels instead of blocking the dashboard.
- **ISR:** Reserve revalidation for suitable historical report snapshots or non-personalized content. Do not serve private tenant analytics from a shared static cache.

Choose the rendering mode per route and data freshness requirement. Avoid caching personalized responses unless the cache key and invalidation policy explicitly include the tenant.

## AI insights

The API calls Gemini only when `GEMINI_API_KEY` is configured and currently returns a completed response rather than a token stream. The endpoint requires an authenticated user and checks workspace ownership before aggregating campaigns. The web analyst currently simulates token-by-token output from mock text. Keep the key on the server, validate and minimize the campaign context sent to the model, and treat generated text as advisory. Add timeouts, redaction, and usage monitoring before enabling this endpoint for production tenants.

## Local development boundaries

- Web origin: `http://localhost:3000`
- API origin: `http://localhost:4000`
- PostgreSQL connection: `DATABASE_URL` in `apps/api/.env`
- Gemini access: `GEMINI_API_KEY` in `apps/api/.env`

Do not commit `.env` files or production credentials.
