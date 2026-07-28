import type {
  AuthResult,
  AuthSession,
  AuthStateChangeEvent,
  AuthStateChangeSubscription,
  AuthUser,
} from "@services/interfaces/types";

export type SignInWithPasswordInput = {
  email: string;
  password: string;
};

export type SignInWithOAuthInput = {
  provider: string;
  options?: {
    redirectTo?: string;
    queryParams?: Record<string, string>;
    scopes?: string;
  };
};

export type OAuthSignInData = {
  provider: string;
  url: string | null;
};

export type CreateAuthUserInput = {
  email: string;
  password?: string;
  email_confirm?: boolean;
  user_metadata?: Record<string, unknown>;
};

export type UpdateAuthUserInput = {
  password?: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
};

export type GenerateAuthLinkInput = {
  type: "signup" | "invite" | "magiclink" | "recovery" | "email_change";
  email: string;
  password?: string;
  options?: { redirectTo?: string };
};

export type GeneratedAuthLink = {
  properties?: {
    action_link?: string;
    hashed_token?: string;
  };
};

export type AuthAdminUserResult = {
  user: AuthUser | null;
};

export interface IAuthService {
  getUser(): Promise<AuthResult<{ user: AuthUser | null }>>;
  getSession(): Promise<AuthResult<{ session: AuthSession | null }>>;
  signOut(): Promise<AuthResult<Record<string, never>>>;
  signInWithPassword(input: SignInWithPasswordInput): Promise<AuthResult<{ session: AuthSession | null }>>;
  signInWithOAuth(input: SignInWithOAuthInput): Promise<AuthResult<OAuthSignInData>>;
  exchangeCodeForSession(code: string): Promise<AuthResult<{ session: AuthSession | null; user: AuthUser | null }>>;
  onAuthStateChange(
    callback: (event: AuthStateChangeEvent, session: AuthSession | null) => void | Promise<void>
  ): AuthStateChangeSubscription;
}

export interface IAuthAdminService {
  getUserById(userId: string): Promise<AuthResult<AuthAdminUserResult>>;
  createUser(input: CreateAuthUserInput): Promise<AuthResult<{ user: AuthUser | null }>>;
  updateUserById(userId: string, input: UpdateAuthUserInput): Promise<AuthResult<{ user: AuthUser | null }>>;
  deleteUser(userId: string, shouldSoftDelete?: boolean): Promise<AuthResult<Record<string, never>>>;
  signOut(userId: string, scope?: "global" | "local" | "others"): Promise<AuthResult<Record<string, never>>>;
  generateLink(input: GenerateAuthLinkInput): Promise<AuthResult<GeneratedAuthLink>>;
}
