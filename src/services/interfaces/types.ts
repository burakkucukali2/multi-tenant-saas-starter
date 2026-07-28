export type AuthIdentity = {
  provider: string;
  id?: string;
};

export type AuthUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
  identities?: AuthIdentity[];
};

export type AuthSession = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  user: AuthUser;
};

export type AuthError = {
  message: string;
  status?: number;
  code?: string;
};

export type AuthResult<T> = {
  data: T | null;
  error: AuthError | null;
};

export type DatabaseError = {
  message: string;
  code?: string;
  details?: string;
  hint?: string;
};

export type DatabaseResult<T> = {
  data: T | null;
  error: Error | null;
  count?: number | null;
};

export type AuthStateChangeEvent =
  | "INITIAL_SESSION"
  | "SIGNED_IN"
  | "SIGNED_OUT"
  | "TOKEN_REFRESHED"
  | "USER_UPDATED"
  | "PASSWORD_RECOVERY"
  | string;

export type AuthStateChangeSubscription = {
  unsubscribe: () => void;
};
