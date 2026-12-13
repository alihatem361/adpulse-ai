# Database ERD and Multi-Tenancy

> **Identity source:** Supabase Auth owns user credentials and identity records. The application stores each authenticated Supabase user ID in `Workspace.ownerId`; it does not duplicate user passwords in the public Prisma schema.

## Entity relationship diagram

```mermaid
erDiagram
    SupabaseAuthUser ||--o{ Workspace : "owns (ownerId; app-enforced)"
    Workspace ||--o{ Campaign : "contains (ON DELETE CASCADE)"
    Campaign ||--o{ AdMetric : "records (ON DELETE CASCADE)"

    SupabaseAuthUser {
        string id PK
        string email
        datetime createdAt
    }

    Workspace {
        string id PK
        string name
        string slug UK
        string currency
        string ownerId
        datetime createdAt
        datetime updatedAt
    }

    Campaign {
        string id PK
        string workspaceId FK
        string name
        enum platform
        enum status
        decimal dailyBudget
        string currency
        string objective
        datetime createdAt
        datetime updatedAt
    }

    AdMetric {
        string id PK
        string campaignId FK
        int impressions
        int clicks
        int conversions
        decimal spend
        decimal revenue
        datetime recordedAt
    }
```

The Supabase Auth user is an external identity entity; `Workspace.ownerId` stores its `auth.users.id` and ownership is enforced by the API after JWT verification. This cross-schema reference is not a PostgreSQL foreign key, so deleting a Supabase user does not cascade automatically. Workspace-to-campaign and campaign-to-metric are one-to-many PostgreSQL relations with `ON DELETE CASCADE`.

The current Prisma model retains `Campaign.currency` for API compatibility while also storing the workspace's default currency. New tenant-aware responses should use the workspace currency as the default.

`AdMetric.revenue` is included in addition to the requested fields because ROAS cannot be calculated from spend and conversion counts alone. Store monetary values as fixed-precision decimals, not floating-point values.

## Multi-tenant data isolation

- Every campaign is scoped by its `workspaceId`; metrics inherit that tenant scope through their campaign.
- Authenticate the user, then verify that the requested workspace is owned by (or is an authorized membership of) that user before every read or write. A client-supplied `workspaceId` is a selector, never proof of authorization.
- Scope campaign lookups and mutations by both resource ID and authorized `workspaceId`. Scope metric aggregation by campaigns belonging to that same workspace.
- Add the access-path indexes `@@index([ownerId])` on `Workspace`, `@@index([workspaceId, status])` on `Campaign`, and `@@index([campaignId, recordedAt])` on `AdMetric`. A unique `(workspaceId, name)` constraint prevents duplicate campaign names within one workspace.
- The diagram models a single owner per workspace. If shared workspaces are required, introduce a `WorkspaceMember` relation and authorize through membership rather than treating `ownerId` as the only access rule.

## Calculated AdTech KPIs

Calculate ratios from summed metrics over the same workspace, campaign set, and time window. Guard zero denominators and return `null` (or an explicitly documented unavailable value) when a denominator is zero.

| KPI | Calculation |
| --- | --- |
| CTR (click-through rate) | `clicks / impressions * 100%` |
| CPC (cost per click) | `spend / clicks` |
| ROAS (return on ad spend) | `revenue / spend` |

Keep rates and monetary values unrounded internally; apply display precision at the API or presentation boundary.
