# REST, SSE, and AI Streaming API Contract

> **Target contract:** This document defines the requested authenticated API surface. The current API implements campaign CRUD, `GET /api/stream`, and `POST /api/ai/insights`; auth and workspace routes are not mounted, requests are not JWT-authenticated, SSE traffic is not persisted, and AI currently returns JSON rather than a stream. Treat the remaining behaviors as implementation requirements, not claims about the running service.

Base URL: `http://localhost:4000`

All JSON requests use `Content-Type: application/json`. Authenticated requests carry the JWT in an `HttpOnly` cookie (shown below as `adpulse_session`; the final cookie name is a deployment choice). The API must derive the authenticated user from this cookie and authorize each requested `workspaceId`; a workspace ID supplied by the client is not authorization. Cookie-authenticated state-changing requests must also follow the deployment's CSRF/origin policy.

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
- **Success:** `200`; set the signed JWT as an `HttpOnly` cookie. Never return `passwordHash`.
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

- **Auth / tenant:** No existing cookie required; no `workspaceId`. Must be explicitly restricted to a safe demo identity/workspace.
- **Request JSON:** `{}`.
- **Success:** `200`; set the same protected cookie as login and return the same `{ "user": { ... } }` shape. Do not silently grant access to arbitrary tenant data.

### `POST /api/auth/logout`

- **Auth / tenant:** Requires the session cookie; no `workspaceId`.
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

- **Auth / tenant:** Requires the session cookie; no tenant selector. Return only workspaces the authenticated user may access.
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
  "objective": "CONVERSIONS",
  "createdAt": "2026-01-01T10:00:00.000Z"
}
```

### `GET /api/campaigns?workspaceId=<id>`

- **Auth / tenant:** Session cookie + authorized `workspaceId` query parameter.
- **Request JSON:** None.
- **Success:** `200`; array of campaigns in the workspace, newest first.
  ```json
  [{ "id": "campaign-id", "workspaceId": "workspace-id", "name": "Winter offers", "platform": "META", "status": "ACTIVE", "dailyBudget": 2500, "objective": "CONVERSIONS", "createdAt": "2026-01-01T10:00:00.000Z" }]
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
