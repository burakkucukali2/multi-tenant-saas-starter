import { mergeSecureCookieOptions } from "@lib/security/cookies";
import type { IAuthAdminService, IAuthService } from "@services/interfaces/auth";
import type { IDatabaseClient } from "@services/interfaces/database";
import type { IStorageService } from "@services/interfaces/storage";
import { wrapDatabaseClient } from "@services/supabase/adapters/database-adapter";
import {
  SupabaseAuthAdminService,
  SupabaseAuthService,
} from "@services/supabase/implementations/supabase-auth-service";
import { SupabaseStorageService } from "@services/supabase/implementations/supabase-storage-service";
import {
  copyResponseCookies,
  createRouteHandlerSupabaseClient,
} from "@services/supabase/route-handler";
import { createServerSupabaseClient } from "@services/supabase/server";
import { createServiceRoleDatabaseClient as createSupabaseServiceRoleDb } from "@services/supabase/service-role-database";
import { createServiceRoleSupabaseClient } from "@services/supabase/service-role";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function createServerServices(): Promise<{
  db: IDatabaseClient;
  auth: IAuthService;
}> {
  const client = await createServerSupabaseClient();
  return {
    db: wrapDatabaseClient(client as never),
    auth: new SupabaseAuthService(client as never),
  };
}

export async function createServerDatabaseClient(): Promise<IDatabaseClient> {
  const client = await createServerSupabaseClient();
  return wrapDatabaseClient(client as never);
}

export async function createServerAuthService(): Promise<IAuthService> {
  const client = await createServerSupabaseClient();
  return new SupabaseAuthService(client as never);
}

export function createServiceRoleDatabaseClient(): IDatabaseClient {
  return createSupabaseServiceRoleDb();
}

export function createServiceRoleAuthAdminService(): IAuthAdminService {
  return new SupabaseAuthAdminService(createServiceRoleSupabaseClient() as never);
}

export function createServiceRoleStorageService(): IStorageService {
  return new SupabaseStorageService(createServiceRoleSupabaseClient() as never);
}

export function createRouteHandlerServices(
  request: NextRequest,
  response: NextResponse
): { db: IDatabaseClient; auth: IAuthService } {
  const client = createRouteHandlerSupabaseClient(request, response);
  return {
    db: wrapDatabaseClient(client as never),
    auth: new SupabaseAuthService(client as never),
  };
}

export function createEphemeralAuthService(): IAuthService {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Supabase environment variables are not configured");
  }
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return new SupabaseAuthService(client as never);
}

export async function createMiddlewareServices(request: NextRequest): Promise<{
  db: IDatabaseClient;
  auth: IAuthService;
  response: NextResponse;
}> {
  let response = NextResponse.next({ request });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const client = createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions: mergeSecureCookieOptions(),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: cookiesToSet => {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, mergeSecureCookieOptions(options));
        });
      },
    },
  });

  return {
    db: wrapDatabaseClient(client as never),
    auth: new SupabaseAuthService(client as never),
    response,
  };
}

export { copyResponseCookies };
