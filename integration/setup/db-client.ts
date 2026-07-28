import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { VALIDATION_PASSWORD } from "../../scripts/validation-personas.constants";
import { requireIntegrationEnv } from "./env";

export type ServiceRoleClient = SupabaseClient;
export type AuthenticatedClient = SupabaseClient;

export function createServiceRoleClient(): ServiceRoleClient {
  const { url, serviceRoleKey } = requireIntegrationEnv();
  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function createAnonClient(): SupabaseClient {
  const { url, anonKey } = requireIntegrationEnv();
  return createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function createAuthenticatedClient(email: string): Promise<AuthenticatedClient> {
  const client = createAnonClient();
  const { error } = await client.auth.signInWithPassword({
    email,
    password: VALIDATION_PASSWORD,
  });

  if (error) throw error;
  return client;
}
