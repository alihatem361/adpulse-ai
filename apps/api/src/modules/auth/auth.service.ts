import type { Session, User } from '@supabase/supabase-js';
import { prisma } from '../../config/db.js';
import { createSupabaseAdminClient, createSupabaseAuthClient } from '../../config/supabase.js';
import { ApiError } from '../../errors/ApiError.js';
import type { AuthenticatedUser } from './auth.types.js';
import { provisionDemoWorkspace } from './demoWorkspace.service.js';

export type AuthSession = {
  session: Session;
  user: User;
};

function isDemoUser(user: User | AuthenticatedUser): boolean {
  const demoEmail = process.env.SUPABASE_DEMO_EMAIL ?? 'demo@adpulse.local';
  return user.email?.toLowerCase() === demoEmail.toLowerCase();
}

function userDisplayName(email: string | null, metadata: Record<string, unknown>): string {
  const fullName = metadata.full_name;
  if (typeof fullName === 'string' && fullName.trim()) return fullName.trim();
  const name = metadata.name;
  if (typeof name === 'string' && name.trim()) return name.trim();
  return email?.split('@')[0] ?? 'AdPulse user';
}

export function serializeUser(user: User | AuthenticatedUser) {
  const metadata: Record<string, unknown> =
    'user_metadata' in user ? user.user_metadata : user.userMetadata;
  const email = user.email ?? null;
  const name =
    typeof metadata.full_name === 'string' && metadata.full_name.trim()
      ? metadata.full_name.trim()
      : typeof metadata.name === 'string' && metadata.name.trim()
        ? metadata.name.trim()
        : email?.split('@')[0] ?? 'AdPulse user';

  return {
    id: user.id,
    email,
    name,
    createdAt: 'created_at' in user ? user.created_at : user.createdAt ?? null,
  };
}

async function ensurePersonalWorkspace(user: User | AuthenticatedUser) {
  const id = user.id;
  const email = user.email;
  const metadata = 'user_metadata' in user ? user.user_metadata : user.userMetadata;
  const slug = `personal-${id}`;
  const workspace = await prisma.workspace.upsert({
    where: { slug },
    create: {
      slug,
      name: `${userDisplayName(email ?? null, metadata)}'s Workspace`,
      currency: 'EGP',
      ownerId: id,
    },
    update: {},
  });

  if (workspace.ownerId !== id) {
    throw new ApiError(409, 'Workspace ownership configuration is invalid.');
  }
  return workspace;
}

export async function signInWithPassword(email: string, password: string): Promise<AuthSession> {
  const { data, error } = await createSupabaseAuthClient().auth.signInWithPassword({ email, password });
  if (error || !data.session || !data.user) {
    throw new ApiError(401, 'Email or password is incorrect.');
  }

  if (isDemoUser(data.user)) {
    await provisionDemoWorkspace(data.user.id);
  } else {
    await ensurePersonalWorkspace(data.user);
  }
  return { session: data.session, user: data.user };
}

export async function createDemoSession(): Promise<AuthSession> {
  const demoModeEnabled =
    process.env.DEMO_MODE_ENABLED === 'true' ||
    (process.env.NODE_ENV !== 'production' && process.env.DEMO_MODE_ENABLED !== 'false');
  if (!demoModeEnabled) {
    throw new ApiError(404, 'Demo sign-in is disabled.');
  }

  const email = process.env.SUPABASE_DEMO_EMAIL ?? 'demo@adpulse.local';
  const admin = createSupabaseAdminClient();
  const auth = createSupabaseAuthClient();
  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: { data: { full_name: 'AdPulse Demo' } },
  });

  if (linkError || !linkData.properties.email_otp) {
    console.error('Supabase could not generate a demo sign-in link:', linkError?.message);
    throw new ApiError(503, 'Demo sign-in is temporarily unavailable.');
  }

  const { data, error } = await auth.auth.verifyOtp({
    email,
    token: linkData.properties.email_otp,
    type: 'magiclink',
  });
  if (error || !data.session || !data.user) {
    console.error('Supabase could not verify the demo sign-in link:', error?.message);
    throw new ApiError(503, 'Demo sign-in is temporarily unavailable.');
  }

  await provisionDemoWorkspace(data.user.id);
  return { session: data.session, user: data.user };
}

export async function listUserWorkspaces(user: AuthenticatedUser) {
  const demo = isDemoUser(user);
  if (demo) {
    await provisionDemoWorkspace(user.id);
  } else {
    await ensurePersonalWorkspace(user);
  }
  return prisma.workspace.findMany({
    where: { ownerId: user.id, ...(demo ? { slug: 'adpulse-demo' } : {}) },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      currency: true,
      ownerId: true,
      createdAt: true,
    },
  });
}
