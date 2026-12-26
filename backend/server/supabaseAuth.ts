import { getSupabaseClient } from './store.ts';
import { getEnvAdminConfig } from './auth.ts';

export interface SupabaseAdminIdentity {
  id: string;
  email: string;
  name: string;
}

function isAdminRole(user: {
  app_metadata?: Record<string, unknown>;
  email?: string;
}): boolean {
  if (user.app_metadata?.role === 'admin') {
    return true;
  }
  const envAdmin = getEnvAdminConfig();
  return Boolean(
    envAdmin && user.email && user.email.toLowerCase() === envAdmin.email.toLowerCase()
  );
}

/**
 * Verifies email+password against Supabase Auth and returns the admin
 * identity when the user has the admin role. Returns null on bad credentials
 * or when the user is not an admin.
 */
export async function verifySupabaseAdmin(
  email: string,
  password: string
): Promise<SupabaseAdminIdentity | null> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    return null;
  }
  const user = data.user;
  if (!isAdminRole(user)) {
    // Not an admin — kill the session we just created
    await sb.auth.signOut().catch(() => undefined);
    return null;
  }
  const name =
    (user.user_metadata?.name as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    email;
  return { id: user.id, email: user.email || email, name };
}

/** True when at least one Supabase Auth user has the admin role. */
export async function hasSupabaseAdmin(): Promise<boolean> {
  const envAdmin = getEnvAdminConfig();
  if (envAdmin) return true;
  const sb = getSupabaseClient();
  const { data, error } = await sb.auth.admin.listUsers({ perPage: 200 });
  if (error) return false;
  return (data.users || []).some((u) => isAdminRole(u));
}

/** Sends a Supabase Auth password-reset email (uses Supabase's email service). */
export async function sendSupabasePasswordReset(email: string): Promise<void> {
  const sb = getSupabaseClient();
  const appUrl = (process.env.APP_URL || '').replace(/\/+$/, '');
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: appUrl ? `${appUrl}/admin/login` : undefined,
  });
  if (error) {
    throw new Error(error.message);
  }
}

/** Finds a Supabase Auth user id by email (admin API). */
export async function findSupabaseUserIdByEmail(
  email: string
): Promise<string | null> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.auth.admin.listUsers({ perPage: 200 });
  if (error) return null;
  const found = (data.users || []).find(
    (u) => (u.email || '').toLowerCase() === email.toLowerCase()
  );
  return found?.id || null;
}

/** Updates a user's password via the admin API. */
export async function updateSupabaseUserPassword(
  userId: string,
  newPassword: string
): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.auth.admin.updateUserById(userId, {
    password: newPassword,
  });
  if (error) {
    throw new Error(error.message);
  }
}
