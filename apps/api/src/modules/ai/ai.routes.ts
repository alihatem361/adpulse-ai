import { Router } from 'express';
import { generateInsights } from './ai.controller.js';

export const aiRoutes = Router();

aiRoutes.post('/insights', generateInsights);
