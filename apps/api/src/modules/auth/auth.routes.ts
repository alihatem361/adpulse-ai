import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireSupabaseAuth } from '../../middlewares/supabaseAuth.js';
import { validateBody } from '../../middlewares/validate.js';
import { demoLogin, login, logout, me } from './auth.controller.js';
import { loginSchema } from './auth.schema.js';

export const authRoutes = Router();

const demoLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

authRoutes.post('/login', validateBody(loginSchema), login);
authRoutes.post('/demo', demoLoginLimiter, demoLogin);
authRoutes.post('/logout', logout);
authRoutes.get('/me', requireSupabaseAuth, me);
