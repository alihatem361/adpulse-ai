import type { RequestHandler } from 'express';
import { trafficEvents, type TrafficEvent } from '../../workers/trafficSimulator.js';

export const streamTraffic: RequestHandler = (req, res) => {
  const workspaceId = req.workspaceId;
  if (!workspaceId) {
    res.status(400).json({
      error: { message: 'A valid workspaceId query parameter is required.', details: [] },
    });
    return;
  }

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
    if (event.workspaceId !== workspaceId) return;
    res.write(`event: traffic\ndata: ${JSON.stringify({ ...event, workspaceId })}\n\n`);
  };

  trafficEvents.on('traffic', sendEvent);
  const heartbeat = setInterval(() => {
    if (!res.writableEnded) res.write(`: heartbeat ${Date.now()}\n\n`);
  }, 20000);

  res.on('close', () => {
    clearInterval(heartbeat);
    trafficEvents.off('traffic', sendEvent);
  });
};
