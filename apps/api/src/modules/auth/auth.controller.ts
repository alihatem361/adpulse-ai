import type { RequestHandler } from 'express';
import { createSupabaseAuthClient } from '../../config/supabase.js';
import { ApiError } from '../../errors/ApiError.js';
import { clearSessionCookies, setSessionCookies } from './auth.session.js';
import { createDemoSession, serializeUser, signInWithPassword } from './auth.service.js';
import type { LoginInput } from './auth.schema.js';

export const login: RequestHandler = async (req, res, next) => {
  try {
    const credentials = req.body as LoginInput;
    const { session, user } = await signInWithPassword(credentials.email, credentials.password);
    setSessionCookies(res, session);
    res.json({ user: serializeUser(user) });
  } catch (error) {
    next(error);
  }
};

export const demoLogin: RequestHandler = async (_req, res, next) => {
  try {
    const { session, user } = await createDemoSession();
    setSessionCookies(res, session);
    res.json({ user: serializeUser(user) });
  } catch (error) {
    next(error);
  }
};

export const logout: RequestHandler = (_req, res) => {
  clearSessionCookies(res);
  res.status(204).end();
};

export const me: RequestHandler = async (req, res, next) => {
  const accessToken = req.supabaseAccessToken;
  if (!accessToken) {
    next(new ApiError(401, 'Authentication is required.'));
    return;
  }

  try {
    const { data, error } = await createSupabaseAuthClient().auth.getUser(accessToken);
    if (error || !data.user) {
      next(new ApiError(401, 'Supabase session is no longer valid.'));
      return;
    }
    res.json({ user: serializeUser(data.user) });
  } catch (error) {
    next(error);
  }
};
