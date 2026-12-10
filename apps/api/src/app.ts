import cors from 'cors';
import express from 'express';
import { errorHandler } from './middlewares/errorHandler.js';
import { aiRoutes } from './modules/ai/ai.routes.js';
import { campaignRoutes } from './modules/campaigns/campaign.routes.js';
import { streamTraffic } from './modules/stream/sse.controller.js';

export const app = express();

app.use(
  cors({
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/campaigns', campaignRoutes);
app.use('/api/ai', aiRoutes);
app.get('/api/stream', streamTraffic);

app.use((_req, res) => {
  res.status(404).json({ error: { message: 'Route not found.', details: [] } });
});
app.use(errorHandler);
