import { config as loadEnv } from "dotenv";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { VALIDATION_WORKSPACE_SLUGS } from "./personas";

loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env") });

export type AdminClient = SupabaseClient;

export function createAdminClient(): AdminClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for E2E admin client"
    );
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function resolveUserIdByEmail(
  email: string,
  supabase: AdminClient = createAdminClient()
): Promise<string> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (error) throw error;
  if (!data?.id) {
    throw new Error(`User not found for email: ${email}`);
  }

  return data.id;
}

export async function resolveWorkspaceIds(
  supabase: AdminClient = createAdminClient()
): Promise<{ wsAId: string; wsBId: string }> {
  const { data, error } = await supabase
    .from("workspaces")
    .select("id, slug")
    .in("slug", [VALIDATION_WORKSPACE_SLUGS.wsA, VALIDATION_WORKSPACE_SLUGS.wsB]);

  if (error) throw error;

  const wsAId = data?.find((row) => row.slug === VALIDATION_WORKSPACE_SLUGS.wsA)?.id;
  const wsBId = data?.find((row) => row.slug === VALIDATION_WORKSPACE_SLUGS.wsB)?.id;

  if (!wsAId || !wsBId) {
    throw new Error("Validation workspaces not found. Run: npm run seed:validation-personas");
  }

  return { wsAId, wsBId };
}

export async function createWorkspaceInviteForE2E(
  workspaceId: string,
  email: string,
  invitedByUserId: string,
  supabase: AdminClient = createAdminClient()
): Promise<{ token: string; inviteId: string }> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 48);

  const { data, error } = await supabase
    .from("invites")
    .insert({
      workspace_id: workspaceId,
      email: email.toLowerCase(),
      role: "member",
      token,
      invited_by: invitedByUserId,
      expires_at: expiresAt.toISOString(),
      status: "pending",
    })
    .select("id")
    .single();

  if (error) throw error;

  return { token, inviteId: data.id };
}
