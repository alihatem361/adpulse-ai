import type { RequestHandler } from 'express';
import jwt, { JsonWebTokenError, TokenExpiredError, type JwtPayload } from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';
import { ApiError } from '../errors/ApiError.js';
import { createSupabaseAuthClient, getSupabaseIssuer, getSupabaseJwksUrl } from '../config/supabase.js';
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  clearSessionCookies,
  setSessionCookies,
} from '../modules/auth/auth.session.js';
import type { AuthenticatedUser } from '../modules/auth/auth.types.js';

let cachedJwksUrl: string | undefined;
let cachedJwksClient: ReturnType<typeof jwksRsa> | undefined;

function getJwksClient(): ReturnType<typeof jwksRsa> {
  const jwksUrl = getSupabaseJwksUrl();
  if (!cachedJwksClient || cachedJwksUrl !== jwksUrl) {
    cachedJwksUrl = jwksUrl;
    cachedJwksClient = jwksRsa({
      jwksUri: jwksUrl,
      cache: true,
      cacheMaxEntries: 5,
      cacheMaxAge: 10 * 60 * 1000,
      rateLimit: true,
      jwksRequestsPerMinute: 10,
    });
  }
  return cachedJwksClient;
}

function getAuthenticatedUser(payload: JwtPayload): AuthenticatedUser {
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new ApiError(401, 'Invalid Supabase session.');
  }

  const metadata =
    typeof payload.user_metadata === 'object' && payload.user_metadata !== null
      ? (payload.user_metadata as Record<string, unknown>)
      : {};

  return {
    id: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : null,
    userMetadata: metadata,
    ...(typeof payload.created_at === 'string' ? { createdAt: payload.created_at } : {}),
  };
}

async function verifyAccessToken(token: string): Promise<AuthenticatedUser> {
  const decoded = jwt.decode(token, { complete: true });
  if (!decoded || typeof decoded.payload === 'string') {
    throw new ApiError(401, 'Invalid Supabase session.');
  }

  const issuer = getSupabaseIssuer();
  let payload: string | JwtPayload;

  try {
    if (decoded.header.alg === 'HS256') {
      const secret = process.env.SUPABASE_JWT_SECRET;
      if (!secret) {
        throw new ApiError(503, 'SUPABASE_JWT_SECRET is required for HS256 tokens.');
      }
      payload = jwt.verify(token, secret, {
        algorithms: ['HS256'],
        audience: 'authenticated',
        issuer,
      });
    } else if (decoded.header.alg === 'ES256' || decoded.header.alg === 'RS256') {
      const signingKey = await getJwksClient().getSigningKey(decoded.header.kid);
      payload = jwt.verify(token, signingKey.getPublicKey(), {
        algorithms: [decoded.header.alg],
        audience: 'authenticated',
        issuer,
      });
    } else {
      throw new ApiError(401, 'Unsupported Supabase session algorithm.');
    }
  } catch (error) {
    if (error instanceof ApiError || error instanceof TokenExpiredError) {
      throw error;
    }
    if (error instanceof JsonWebTokenError || (error instanceof Error && error.name === 'SigningKeyNotFoundError')) {
      throw new ApiError(401, 'Invalid Supabase session.');
    }
    throw new ApiError(503, 'Unable to verify Supabase signing keys.');
  }

  if (typeof payload === 'string') {
    throw new ApiError(401, 'Invalid Supabase session.');
  }

  return getAuthenticatedUser(payload);
}

function respondUnauthorized(res: Parameters<RequestHandler>[1], message: string): void {
  clearSessionCookies(res);
  res.status(401).json({ error: { message, details: [] } });
}

export const requireSupabaseAuth: RequestHandler = async (req, res, next) => {
  const cookieToken = req.cookies?.[ACCESS_TOKEN_COOKIE];
  const authorization = req.get('authorization');
  const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const accessToken = typeof cookieToken === 'string' ? cookieToken : bearerToken;
  const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];

  if (!accessToken) {
    res.status(401).json({ error: { message: 'Authentication is required.', details: [] } });
    return;
  }

  try {
    let user: AuthenticatedUser;
    let activeToken = accessToken;

    try {
      user = await verifyAccessToken(accessToken);
    } catch (error) {
      if (!(error instanceof TokenExpiredError) || typeof refreshToken !== 'string') {
        throw error;
      }

      const { data, error: refreshError } = await createSupabaseAuthClient().auth.refreshSession({
        refresh_token: refreshToken,
      });
      if (refreshError || !data.session) {
        respondUnauthorized(res, 'Supabase session has expired. Please sign in again.');
        return;
      }

      activeToken = data.session.access_token;
      user = await verifyAccessToken(activeToken);
      setSessionCookies(res, data.session);
    }

    req.authUser = user;
    req.supabaseAccessToken = activeToken;
    next();
  } catch (error) {
    if (error instanceof ApiError && error.statusCode !== 401) {
      next(error);
      return;
    }
    respondUnauthorized(res, 'Invalid or expired Supabase session.');
  }
};
