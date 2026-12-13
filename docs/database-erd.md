# Database ERD and Multi-Tenancy

> **Target blueprint:** This schema describes the requested authenticated, workspace-owned model. The current Prisma schema has no `User` model, stores `currency` on `Campaign`, and does not yet include `Campaign.objective`. Add those differences through a reviewed schema migration before implementing this contract.

## Entity relationship diagram

```mermaid
erDiagram
    User ||--o{ Workspace : "owns (ON DELETE CASCADE)"
    Workspace ||--o{ Campaign : "contains (ON DELETE CASCADE)"
    Campaign ||--o{ AdMetric : "records (ON DELETE CASCADE)"

    User {
        string id PK
        string email UK
        string passwordHash
        string name
        datetime createdAt
    }

    Workspace {
        string id PK
        string name
        string currency
        string ownerId FK
        datetime createdAt
    }

    Campaign {
        string id PK
        string workspaceId FK
        string name
        enum platform
        enum status
        decimal dailyBudget
        string objective
        datetime createdAt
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

`User.email` is unique. The owner-to-workspace, workspace-to-campaign, and campaign-to-metric relationships are one-to-many. Deleting a user cascades to owned workspaces; deleting a workspace cascades to its campaigns; deleting a campaign cascades to its metrics. These cascade rules are part of the target design and must be applied explicitly to the PostgreSQL foreign keys.

`AdMetric.revenue` is included in addition to the requested fields because ROAS cannot be calculated from spend and conversion counts alone. Store monetary values as fixed-precision decimals, not floating-point values.

## Multi-tenant data isolation

- Every campaign is scoped by its `workspaceId`; metrics inherit that tenant scope through their campaign.
- Authenticate the user, then verify that the requested workspace is owned by (or is an authorized membership of) that user before every read or write. A client-supplied `workspaceId` is a selector, never proof of authorization.
- Scope campaign lookups and mutations by both resource ID and authorized `workspaceId`. Scope metric aggregation by campaigns belonging to that same workspace.
- Add the access-path indexes `@@index([workspaceId, status])` on `Campaign` and `@@index([campaignId, recordedAt])` on `AdMetric`. A unique `(workspaceId, name)` constraint is recommended to prevent duplicate campaign names within one workspace.
- The diagram models a single owner per workspace. If shared workspaces are required, introduce a `WorkspaceMember` relation and authorize through membership rather than treating `ownerId` as the only access rule.

## Calculated AdTech KPIs

Calculate ratios from summed metrics over the same workspace, campaign set, and time window. Guard zero denominators and return `null` (or an explicitly documented unavailable value) when a denominator is zero.

| KPI | Calculation |
| --- | --- |
| CTR (click-through rate) | `clicks / impressions * 100%` |
| CPC (cost per click) | `spend / clicks` |
| ROAS (return on ad spend) | `revenue / spend` |

Keep rates and monetary values unrounded internally; apply display precision at the API or presentation boundary.
