# Backend Architecture

> **Target blueprint:** The diagrams describe the requested integrated system. The current web client still uses an in-memory mock service; JWT authentication, tenant-guard middleware, and workspace/auth routes are not yet present in `apps/api`.

## Request path and layered architecture

```mermaid
flowchart TD
    Client["Next.js Client"]
    Router["Express Router"]
    Auth["Auth Middleware<br/>JWT in HTTP-only cookie"]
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

The router selects a route; middleware authenticates and authorizes before application logic runs. Tenant authorization must be performed server-side for every workspace-scoped operation, including campaign ID lookups. Controllers translate HTTP input/output, services own business rules and tenant-scoped queries, and Prisma is the API's database access boundary. Do not expose Supabase credentials or connect the browser directly to the database.

Use an `HttpOnly`, `Secure` (in production), appropriately `SameSite` cookie for the JWT. Protect cookie-authenticated state-changing requests against CSRF, enforce cookie expiry/revocation policy, and validate request origins as appropriate to the deployment.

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
