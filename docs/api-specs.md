# REST, SSE, and AI Streaming API Contract

> **Implementation status:** Supabase Auth login/demo/logout/me, workspace listing, and workspace ownership checks for campaigns, AI, and SSE are implemented. The frontend is not yet connected; SSE events are not persisted, and AI currently returns JSON rather than a token stream.

Base URL: `http://localhost:4000`

All JSON requests use `Content-Type: application/json`. Supabase Auth access and refresh tokens are set in `HttpOnly` cookies named `adpulse_session` and `adpulse_refresh`. The Express middleware verifies the access JWT using the configured Supabase JWKS URL (or `SUPABASE_JWT_SECRET` for HS256), and refreshes an expired access token from the refresh cookie. The API compares every requested `workspaceId` with the authenticated user's `Workspace.ownerId`; a client-supplied workspace ID is not authorization. State-changing requests with an `Origin` header must match `WEB_ORIGIN`.

## Common response conventions

Errors use this envelope:

```json
{
  "error": {
    "message": "A human-readable error message",
    "details": []
  }
}
```

| Status | Meaning |
| --- | --- |
| `200` | Successful read or update |
| `201` | Resource created |
| `204` | Successful delete or logout; no response body |
| `400` | Invalid or missing input |
| `401` | Missing or invalid authentication |
| `403` | Authenticated user is not authorized for the workspace |
| `404` | Resource not found in the authorized workspace |
| `503` | Optional upstream integration unavailable |
| `500` | Unexpected server error |

The example campaign object uses JSON numbers for monetary fields at the API boundary. Persist monetary amounts as fixed-precision decimals.

## Service health

### `GET /health`

- **Auth / tenant:** None.
- **Request JSON:** None.
- **Success:** `200`.
  ```json
  { "status": "ok" }
  ```

## Auth

### `POST /api/auth/login`

- **Auth / tenant:** No existing cookie required; no `workspaceId`.
- **Request JSON:**
  ```json
  { "email": "analyst@example.com", "password": "user-supplied-password" }
  ```
- **Success:** `200`; delegate credential verification to Supabase Auth and set access and refresh tokens in HTTP-only cookies. Never return tokens or secret keys in JSON.
  ```json
  {
    "user": {
      "id": "user-id",
      "email": "analyst@example.com",
      "name": "Ad Analyst",
      "createdAt": "2026-01-01T10:00:00.000Z"
    }
  }
  ```

### `POST /api/auth/demo`

- **Auth / tenant:** No existing cookie required; no `workspaceId`. Rate-limited. Enabled by default outside production; production requires `DEMO_MODE_ENABLED=true`.
- **Request JSON:** `{}`.
- **Success:** `200`; the server creates/verifies a Supabase magic-link OTP for the configured fixed demo user, provisions its owned workspace and sample campaigns idempotently, then sets the same protected cookies as login and returns `{ "user": { ... } }`. No manual user signup or client-supplied demo identity is accepted.

### `POST /api/auth/logout`

- **Auth / tenant:** No active session is required; no `workspaceId`.
- **Request JSON:** None.
- **Success:** `204`; expire/clear the cookie using matching path and security attributes.

### `GET /api/auth/me`

- **Auth / tenant:** Requires the session cookie; no `workspaceId`.
- **Request JSON:** None.
- **Success:** `200`.
  ```json
  {
    "user": {
      "id": "user-id",
      "email": "analyst@example.com",
      "name": "Ad Analyst",
      "createdAt": "2026-01-01T10:00:00.000Z"
    }
  }
  ```

## Workspaces

### `GET /api/workspaces`

- **Auth / tenant:** Requires the session cookie; no tenant selector. Return only workspaces owned by the authenticated Supabase user. If the user has none, provision a personal workspace.
- **Request JSON:** None.
- **Success:** `200`.
  ```json
  [
    {
      "id": "workspace-id",
      "name": "Northstar",
      "currency": "EGP",
      "ownerId": "user-id",
      "createdAt": "2026-01-01T10:00:00.000Z"
    }
  ]
  ```

## Campaigns

Every campaign request requires the session cookie and an authorized workspace. For list/read/update/delete, provide `workspaceId` as a query parameter; for create, provide it in the JSON body. Resolve campaign IDs within that workspace to prevent cross-tenant access.

Campaign enum values: `platform` is `META`, `GOOGLE`, or `TIKTOK`; `status` is `DRAFT`, `ACTIVE`, or `PAUSED`.

Canonical campaign response:

```json
{
  "id": "campaign-id",
  "workspaceId": "workspace-id",
  "name": "Winter offers",
  "platform": "META",
  "status": "ACTIVE",
  "dailyBudget": 2500,
  "currency": "EGP",
  "objective": "CONVERSIONS",
  "createdAt": "2026-01-01T10:00:00.000Z",
  "updatedAt": "2026-01-01T10:00:00.000Z"
}
```

### `GET /api/campaigns?workspaceId=<id>`

- **Auth / tenant:** Session cookie + authorized `workspaceId` query parameter.
- **Request JSON:** None.
- **Success:** `200`; array of campaigns in the workspace, newest first.
  ```json
  [{ "id": "campaign-id", "workspaceId": "workspace-id", "name": "Winter offers", "platform": "META", "status": "ACTIVE", "dailyBudget": 2500, "currency": "EGP", "objective": "CONVERSIONS", "createdAt": "2026-01-01T10:00:00.000Z", "updatedAt": "2026-01-01T10:00:00.000Z" }]
  ```

### `POST /api/campaigns`

- **Auth / tenant:** Session cookie + authorized `workspaceId` in the body.
- **Request JSON:**
  ```json
  {
    "workspaceId": "workspace-id",
    "name": "Winter offers",
    "platform": "META",
    "status": "DRAFT",
    "dailyBudget": 2500,
    "currency": "EGP",
    "objective": "CONVERSIONS"
  }
  ```
- **Success:** `201`; created campaign using the canonical campaign response shape.

### `GET /api/campaigns/:id?workspaceId=<id>`

- **Auth / tenant:** Session cookie + authorized `workspaceId` query parameter.
- **Request JSON:** None.
- **Success:** `200`; one campaign using the canonical campaign response shape. Return `404` if the campaign does not belong to the authorized workspace or does not exist.

### `PATCH /api/campaigns/:id?workspaceId=<id>`

- **Auth / tenant:** Session cookie + authorized `workspaceId` query parameter.
- **Request JSON:** At least one updatable field; `workspaceId`, `id`, and `createdAt` are not update fields.
  ```json
  {
    "name": "Winter offers - retargeting",
    "platform": "META",
    "status": "ACTIVE",
    "dailyBudget": 3000,
    "objective": "CONVERSIONS"
  }
  ```
- **Success:** `200`; updated campaign using the canonical campaign response shape.

### `DELETE /api/campaigns/:id?workspaceId=<id>`

- **Auth / tenant:** Session cookie + authorized `workspaceId` query parameter.
- **Request JSON:** None.
- **Success:** `204`; no body. Deleting a campaign cascades to its metric rows.

## Real-time stream

### `GET /api/stream?workspaceId=<id>`

- **Auth / tenant:** Session cookie + authorized `workspaceId` query parameter.
- **Request JSON:** None.
- **Success:** `200`, `Content-Type: text/event-stream`.
- **Event format:** UTF-8 SSE frames separated by a blank line. The first event is `connected`; subsequent events are named `traffic`.
  ```text
  event: connected
  data: {"workspaceId":"workspace-id","connectedAt":"2026-01-01T10:00:00.000Z"}

  event: traffic
  data: {"id":"event-id","workspaceId":"workspace-id","type":"click","platform":"META","campaignName":"Winter offers","amount":12.5,"occurredAt":"2026-01-01T10:00:05.000Z"}
  ```
- **Lifecycle:** The server sends simulator/provider traffic as available (the simulator target cadence is every five seconds), optionally sends SSE keepalive comments, and removes the connection listener and timers on disconnect. The browser reconnects with `EventSource` as appropriate.

## AI Analyst

### `POST /api/ai/insights`

- **Auth / tenant:** Session cookie + authorized `workspaceId` in the body.
- **Request JSON:**
  ```json
  { "workspaceId": "workspace-id" }
  ```
- **Success:** `200`, `Content-Type: text/plain; charset=utf-8`, streamed as UTF-8 text chunks. Each received chunk is appended to the in-progress insight; the stream ends when generation completes. This contract intentionally differs from the current JSON response `{ "insights": "..." }`.
- **Unavailable integration:** `503` with the common error envelope if Gemini is not configured. If an error occurs after streaming headers are sent, terminate the stream and log/report it through the API's standard error handling; do not emit a misleading success JSON body.

The API aggregates only campaigns and metrics in the authorized workspace, sends minimized structured context to Gemini, and never exposes the Gemini key to the client. Generated suggestions are advisory, not guarantees.
