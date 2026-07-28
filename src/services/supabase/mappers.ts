import type { AuthError, AuthSession, AuthUser, DatabaseError } from "@services/interfaces/types";

export function mapAuthError(error: { message: string; status?: number; code?: string } | null): AuthError | null {
  if (!error) return null;
  return {
    message: error.message,
    status: error.status,
    code: error.code,
  };
}

export function mapDatabaseError(
  error: { message: string; code?: string; details?: string; hint?: string } | null
): Error | null {
  if (!error) return null;
  const mapped = new Error(error.message) as Error & DatabaseError;
  mapped.code = error.code;
  mapped.details = error.details;
  mapped.hint = error.hint;
  return mapped;
}

export function mapAuthUser(user: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
  identities?: { provider: string; id?: string }[];
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    user_metadata: user.user_metadata,
    app_metadata: user.app_metadata,
    identities: user.identities?.map((identity) => ({
      provider: identity.provider,
      id: identity.id,
    })),
  };
}

export function mapAuthSession(session: {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  user: Parameters<typeof mapAuthUser>[0];
}): AuthSession {
  return {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_in: session.expires_in,
    expires_at: session.expires_at,
    user: mapAuthUser(session.user),
  };
}
