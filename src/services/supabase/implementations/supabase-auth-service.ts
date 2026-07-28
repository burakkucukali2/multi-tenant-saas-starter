import type {
  CreateAuthUserInput,
  GenerateAuthLinkInput,
  IAuthAdminService,
  IAuthService,
  SignInWithOAuthInput,
  SignInWithPasswordInput,
  UpdateAuthUserInput,
} from "@services/interfaces/auth";
import type {
  AuthResult,
  AuthSession,
  AuthStateChangeEvent,
  AuthStateChangeSubscription,
} from "@services/interfaces/types";
import { mapAuthError, mapAuthSession, mapAuthUser } from "@services/supabase/mappers";

type SupabaseAuthClient = {
  getUser: () => Promise<{ data: { user: unknown }; error: unknown }>;
  getSession: () => Promise<{ data: { session: unknown }; error: unknown }>;
  signOut: () => Promise<{ error: unknown }>;
  signInWithPassword: (input: SignInWithPasswordInput) => Promise<{ data: { session: unknown }; error: unknown }>;
  signInWithOAuth: (input: SignInWithOAuthInput) => Promise<{ data: { provider: string; url: string | null }; error: unknown }>;
  exchangeCodeForSession: (code: string) => Promise<{ data: { session: unknown; user: unknown }; error: unknown }>;
  onAuthStateChange: (
    callback: (event: AuthStateChangeEvent, session: unknown) => void | Promise<void>
  ) => { data: { subscription: AuthStateChangeSubscription } };
};

type SupabaseAuthAdminClient = {
  getUserById: (userId: string) => Promise<{ data: { user: unknown }; error: unknown }>;
  createUser: (input: CreateAuthUserInput) => Promise<{ data: { user: unknown }; error: unknown }>;
  updateUserById: (
    userId: string,
    input: UpdateAuthUserInput
  ) => Promise<{ data: { user: unknown }; error: unknown }>;
  deleteUser: (userId: string, shouldSoftDelete?: boolean) => Promise<{ error: unknown }>;
  signOut: (userId: string, scope?: string) => Promise<{ error: unknown }>;
  generateLink: (input: GenerateAuthLinkInput) => Promise<{ data: unknown; error: unknown }>;
};

type SupabaseAuthHost = {
  auth: SupabaseAuthClient & { admin?: SupabaseAuthAdminClient };
};

export class SupabaseAuthService implements IAuthService {
  constructor(private readonly client: SupabaseAuthHost) {}

  async getUser(): Promise<AuthResult<{ user: import("@services/interfaces/types").AuthUser | null }>> {
    const { data, error } = await this.client.auth.getUser();
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    const user = data.user ? mapAuthUser(data.user as Parameters<typeof mapAuthUser>[0]) : null;
    return { data: { user }, error: null };
  }

  async getSession(): Promise<AuthResult<{ session: AuthSession | null }>> {
    const { data, error } = await this.client.auth.getSession();
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    const session = data.session
      ? mapAuthSession(data.session as Parameters<typeof mapAuthSession>[0])
      : null;
    return { data: { session }, error: null };
  }

  async signOut(): Promise<AuthResult<Record<string, never>>> {
    const { error } = await this.client.auth.signOut();
    return { data: {}, error: mapAuthError(error as { message: string; status?: number; code?: string } | null) };
  }

  async signInWithPassword(
    input: SignInWithPasswordInput
  ): Promise<AuthResult<{ session: AuthSession | null }>> {
    const { data, error } = await this.client.auth.signInWithPassword(input);
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    const session = data.session
      ? mapAuthSession(data.session as Parameters<typeof mapAuthSession>[0])
      : null;
    return { data: { session }, error: null };
  }

  async signInWithOAuth(input: SignInWithOAuthInput): Promise<AuthResult<{ provider: string; url: string | null }>> {
    const { data, error } = await this.client.auth.signInWithOAuth(input);
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    return { data: { provider: data.provider, url: data.url }, error: null };
  }

  async exchangeCodeForSession(
    code: string
  ): Promise<AuthResult<{ session: AuthSession | null; user: import("@services/interfaces/types").AuthUser | null }>> {
    const { data, error } = await this.client.auth.exchangeCodeForSession(code);
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    const session = data.session
      ? mapAuthSession(data.session as Parameters<typeof mapAuthSession>[0])
      : null;
    const user = data.user ? mapAuthUser(data.user as Parameters<typeof mapAuthUser>[0]) : null;
    return { data: { session, user }, error: null };
  }

  onAuthStateChange(
    callback: (event: AuthStateChangeEvent, session: AuthSession | null) => void | Promise<void>
  ): AuthStateChangeSubscription {
    const { data } = this.client.auth.onAuthStateChange((event, session) => {
      const mappedSession = session
        ? mapAuthSession(session as Parameters<typeof mapAuthSession>[0])
        : null;
      void callback(event, mappedSession);
    });
    return data.subscription;
  }
}

export class SupabaseAuthAdminService implements IAuthAdminService {
  constructor(private readonly client: SupabaseAuthHost) {}

  private get admin(): SupabaseAuthAdminClient {
    if (!this.client.auth.admin) {
      throw new Error("Auth admin API is not available on this client");
    }
    return this.client.auth.admin;
  }

  async getUserById(
    userId: string
  ): Promise<AuthResult<{ user: import("@services/interfaces/types").AuthUser | null }>> {
    const { data, error } = await this.admin.getUserById(userId);
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    const user = data.user ? mapAuthUser(data.user as Parameters<typeof mapAuthUser>[0]) : null;
    return { data: { user }, error: null };
  }

  async createUser(
    input: CreateAuthUserInput
  ): Promise<AuthResult<{ user: import("@services/interfaces/types").AuthUser | null }>> {
    const { data, error } = await this.admin.createUser(input);
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    const user = data.user ? mapAuthUser(data.user as Parameters<typeof mapAuthUser>[0]) : null;
    return { data: { user }, error: null };
  }

  async updateUserById(
    userId: string,
    input: UpdateAuthUserInput
  ): Promise<AuthResult<{ user: import("@services/interfaces/types").AuthUser | null }>> {
    const { data, error } = await this.admin.updateUserById(userId, input);
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    const user = data.user ? mapAuthUser(data.user as Parameters<typeof mapAuthUser>[0]) : null;
    return { data: { user }, error: null };
  }

  async deleteUser(
    userId: string,
    shouldSoftDelete = false
  ): Promise<AuthResult<Record<string, never>>> {
    const { error } = await this.admin.deleteUser(userId, shouldSoftDelete);
    return { data: {}, error: mapAuthError(error as { message: string; status?: number; code?: string } | null) };
  }

  async signOut(
    userId: string,
    scope: "global" | "local" | "others" = "global"
  ): Promise<AuthResult<Record<string, never>>> {
    const { error } = await this.admin.signOut(userId, scope);
    return { data: {}, error: mapAuthError(error as { message: string; status?: number; code?: string } | null) };
  }

  async generateLink(
    input: GenerateAuthLinkInput
  ): Promise<AuthResult<import("@services/interfaces/auth").GeneratedAuthLink>> {
    const { data, error } = await this.admin.generateLink(input);
    const mappedError = mapAuthError(error as { message: string; status?: number; code?: string } | null);
    if (mappedError) return { data: null, error: mappedError };
    return { data: data as import("@services/interfaces/auth").GeneratedAuthLink, error: null };
  }
}
