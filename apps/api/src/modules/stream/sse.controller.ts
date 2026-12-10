import type { RequestHandler } from 'express';
import { z } from 'zod';
import { trafficEvents, type TrafficEvent } from '../../workers/trafficSimulator.js';

const workspaceQuerySchema = z.object({
  workspaceId: z.string().min(1),
});

export const streamTraffic: RequestHandler = (req, res) => {
  const parsed = workspaceQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({
      error: { message: 'A valid workspaceId query parameter is required.', details: [] },
    });
    return;
  }

  const { workspaceId } = parsed.data;
  res.status(200);
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();
  res.write('retry: 5000\n');
  res.write(`event: connected\ndata: ${JSON.stringify({ workspaceId, connectedAt: new Date().toISOString() })}\n\n`);

  const sendEvent = (event: TrafficEvent): void => {
    if (event.workspaceId !== 'demo-workspace' && event.workspaceId !== workspaceId) return;
    res.write(`event: traffic\ndata: ${JSON.stringify({ ...event, workspaceId })}\n\n`);
  };

  const heartbeat = setInterval(() => {
    res.write(`: heartbeat ${Date.now()}\n\n`);
  }, 20000);

  trafficEvents.on('traffic', sendEvent);
  req.on('close', () => {
    clearInterval(heartbeat);
    trafficEvents.off('traffic', sendEvent);
  });
};
