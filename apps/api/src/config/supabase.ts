import { createClient } from '@supabase/supabase-js';
import { ApiError } from '../errors/ApiError.js';

const authOptions = {
  auth: {
    autoRefreshToken: false,
    detectSessionInUrl: false,
    persistSession: false,
  },
};

function getSupabaseUrl(): string {
  const url = process.env.SUPABASE_URL;
  if (!url) {
    throw new ApiError(503, 'Supabase Auth is not configured.');
  }

  try {
    return new URL(url).origin;
  } catch {
    throw new ApiError(503, 'SUPABASE_URL must be a valid URL.');
  }
}

export function getSupabaseIssuer(): string {
  return `${getSupabaseUrl()}/auth/v1`;
}

export function getSupabaseJwksUrl(): string {
  const configuredUrl = process.env.SUPABASE_JWKS_URL;
  if (configuredUrl) {
    try {
      return new URL(configuredUrl).toString();
    } catch {
      throw new ApiError(503, 'SUPABASE_JWKS_URL must be a valid URL.');
    }
  }

  return `${getSupabaseIssuer()}/.well-known/jwks.json`;
}

export function createSupabaseAuthClient() {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!key) {
    throw new ApiError(503, 'SUPABASE_PUBLISHABLE_KEY is not configured.');
  }

  return createClient(getSupabaseUrl(), key, authOptions);
}

export function createSupabaseAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new ApiError(503, 'SUPABASE_SECRET_KEY is not configured.');
  }

  return createClient(getSupabaseUrl(), key, authOptions);
}
