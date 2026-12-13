import type { Response } from 'express';
import type { Session } from '@supabase/supabase-js';

export const ACCESS_TOKEN_COOKIE = 'adpulse_session';
export const REFRESH_TOKEN_COOKIE = 'adpulse_refresh';

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };
}

export function setSessionCookies(res: Response, session: Session): void {
  const baseOptions = cookieOptions();
  res.cookie(ACCESS_TOKEN_COOKIE, session.access_token, {
    ...baseOptions,
    maxAge: session.expires_in * 1000,
  });
  res.cookie(REFRESH_TOKEN_COOKIE, session.refresh_token, {
    ...baseOptions,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

export function clearSessionCookies(res: Response): void {
  const options = cookieOptions();
  res.clearCookie(ACCESS_TOKEN_COOKIE, options);
  res.clearCookie(REFRESH_TOKEN_COOKIE, options);
}
