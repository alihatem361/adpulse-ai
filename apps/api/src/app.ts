import cors from 'cors';
import cookieParser from 'cookie-parser';
import express from 'express';
import { errorHandler } from './middlewares/errorHandler.js';
import { requireTrustedOrigin } from './middlewares/requireTrustedOrigin.js';
import { requireSupabaseAuth } from './middlewares/supabaseAuth.js';
import { requireWorkspaceAccess } from './middlewares/requireWorkspaceAccess.js';
import { aiRoutes } from './modules/ai/ai.routes.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { campaignRoutes } from './modules/campaigns/campaign.routes.js';
import { streamTraffic } from './modules/stream/sse.controller.js';
import { workspaceRoutes } from './modules/workspaces/workspace.routes.js';

export const app = express();

app.use(
  cors({
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(requireTrustedOrigin);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/auth', authRoutes);
app.use('/api/workspaces', requireSupabaseAuth, workspaceRoutes);
app.use('/api/campaigns', requireSupabaseAuth, requireWorkspaceAccess, campaignRoutes);
app.use('/api/ai', requireSupabaseAuth, requireWorkspaceAccess, aiRoutes);
app.get('/api/stream', requireSupabaseAuth, requireWorkspaceAccess, streamTraffic);

app.use((_req, res) => {
  res.status(404).json({ error: { message: 'Route not found.', details: [] } });
});
app.use(errorHandler);
