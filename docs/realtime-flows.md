# Real-Time Flows

> **Implementation status:** The SSE endpoint now verifies Supabase sessions and workspace ownership. The simulator still only emits in-process events (it does not write them to PostgreSQL), the current web client uses mock events, and Gemini currently returns a completed JSON response rather than streamed tokens. The diagrams below show the target end-to-end flows.

## Real-time traffic and SSE pipeline

```mermaid
sequenceDiagram
    autonumber
    participant UI as Next.js Dashboard
    participant API as Express API / SSE Controller
    participant Sim as TrafficSimulator
    participant DB as PostgreSQL
    participant Prisma as Prisma
    participant Bus as Node EventEmitter
    participant Cache as React Query

    UI->>API: GET /api/stream?workspaceId=... (HTTP-only cookie)
    API->>API: Authenticate user and authorize workspaceId
    API-->>UI: 200 text/event-stream; event: connected
    Note over Sim: Generate a tenant-scoped traffic event every 5 seconds
    loop Every 5 seconds
        Sim->>Prisma: Persist normalized event / update AdMetric
        Prisma->>DB: INSERT or UPDATE metric
        DB-->>Prisma: Commit
        Prisma-->>Sim: Persisted event
        Sim->>Bus: Emit traffic event
        Bus-->>API: Deliver event to matching workspace listeners
        API-->>UI: data: {...} (SSE traffic event)
        UI->>Cache: Update live-feed / metrics cache
    end
    UI-xAPI: Close stream / navigate away
    API->>Bus: Remove this connection's listener
    API->>API: Clear connection heartbeat and close response
```

The SSE response uses `Content-Type: text/event-stream`. Send a named `traffic` event with JSON in the `data:` field, and a `connected` event when the connection is established. Authenticate and authorize the requested workspace before opening the stream; never fan out one tenant's events to another tenant's connections. Keepalive comments may be used for intermediaries, and connection-close cleanup must remove only that connection's listener and timers.

## Gemini AI streaming insights

```mermaid
sequenceDiagram
    autonumber
    participant UI as Next.js Analyst UI
    participant API as Express AI Controller
    participant Auth as Auth / Tenant Guard
    participant Service as AI Insights Service
    participant DB as PostgreSQL
    participant Prisma as Prisma
    participant Gemini as Gemini API

    UI->>API: POST /api/ai/insights + JSON workspaceId (HTTP-only cookie)
    API->>Auth: Authenticate and authorize workspace
    Auth-->>API: Authorized principal + workspace context
    API->>Service: Generate insights for authorized workspace
    Service->>Prisma: Aggregate campaign metrics for workspace and time range
    Prisma->>DB: Read campaigns and AdMetric rows
    DB-->>Prisma: Scoped aggregate data
    Prisma-->>Service: Campaign performance summary
    Service->>Gemini: Send minimized structured context + analysis instruction
    Gemini-->>Service: Stream generated token chunks
    loop Until generation completes
        Service-->>API: Next text chunk
        API-->>UI: Chunked text response
        UI->>UI: Append chunk to current insight
    end
    Service-->>API: Stream complete
    API-->>UI: Close response
```

The AI service must aggregate only data authorized for the requested workspace, minimize context sent to Gemini, and keep provider credentials server-side. The target response is a chunked text stream (not JSON); define an explicit error behavior for failures that occur after headers have been sent. Treat model output as advisory, and add rate limits, timeouts, redaction, and usage monitoring before production use.
