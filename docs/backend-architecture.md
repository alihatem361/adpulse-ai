# Backend Architecture

> **Implementation status:** Supabase Auth cookie/JWT verification, workspace ownership checks, and auth/workspace routes are now present in `apps/api`. The web client still uses an in-memory mock service; simulator persistence and Gemini token streaming remain target-state work.

## Request path and layered architecture

```mermaid
flowchart TD
    Client["Next.js Client"]
    Router["Express Router"]
    Auth["Auth Middleware<br/>Supabase access JWT in HTTP-only cookie<br/>JWKS or HS256 secret verification"]
    Tenant["Tenant Guard Middleware<br/>authorize workspaceId for user"]
    Validate["Zod Validation Middleware"]
    Controller["Controller"]
    Service["Service Layer"]
    Prisma["Prisma ORM"]
    Database[("Supabase PostgreSQL")]

    Client -->|HTTPS request + cookie| Router
    Router --> Auth
    Auth -->|authenticated principal| Tenant
    Tenant -->|authorized workspace context| Validate
    Validate -->|validated input| Controller
    Controller --> Service
    Service --> Prisma
    Prisma --> Database
    Auth -.->|401 when absent or invalid| Client
    Tenant -.->|403 when not authorized| Client
    Validate -.->|400 for invalid input| Client
```

The router selects a route; middleware verifies Supabase-issued JWTs before application logic runs. For each workspace-scoped operation, the tenant guard compares `workspaceId` with the authenticated user's `Workspace.ownerId`, including campaign ID lookups. Controllers translate HTTP input/output, services own business rules and tenant-scoped queries, and Prisma is the API's database access boundary. The owner ID references Supabase Auth's `auth.users.id`; user passwords remain managed by Supabase Auth.

The API stores Supabase access and refresh tokens in `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production), refreshes expired access tokens, and checks origins on state-changing requests. Keep the Supabase secret key server-only; it is used only for the reviewer Demo Mode admin flow. Never expose database or secret keys to the browser.

## Data ingestion adapter pattern

```mermaid
flowchart LR
    Source["Traffic / Ad Provider"]
    Contract["AdProviderInterface"]
    Simulator["TrafficSimulatorAdapter<br/>(active)"]
    Meta["MetaAdsAdapter<br/>(ready for implementation)"]
    Google["GoogleAdsAdapter<br/>(ready for implementation)"]
    TikTok["TikTokAdsAdapter<br/>(ready for implementation)"]
    Normalize["Normalized Ad Event"]
    Ingestion["Ingestion Service"]
    Persist["Prisma / PostgreSQL"]
    Publish["EventEmitter / SSE"]

    Source --> Contract
    Contract -.->|implemented by| Simulator
    Contract -.->|implement| Meta
    Contract -.->|implement| Google
    Contract -.->|implement| TikTok
    Simulator --> Normalize
    Meta --> Normalize
    Google --> Normalize
    TikTok --> Normalize
    Normalize --> Ingestion
    Ingestion --> Persist
    Ingestion --> Publish
```

Each adapter should translate its source-specific events into one validated internal event shape. The ingestion service should own idempotency, tenant assignment, persistence, and publishing so that provider integrations and the simulator share the same processing path. The current simulator emits in-process events; persistence through this ingestion service is part of the target architecture, not current behavior.
