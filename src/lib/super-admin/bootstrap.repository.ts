import type { IDatabaseClient } from "@services/interfaces/database";

export type BootstrapSuperAdminResult = "created" | "already_bootstrapped";

export type BootstrapProfileRow = {
  email: string | null;
  is_banned: boolean | null;
  deleted_at: string | null;
};

export async function bootstrapSuperAdminRPC(
  supabase: IDatabaseClient,
  userId: string,
  email: string
): Promise<BootstrapSuperAdminResult> {
  const { error } = await supabase.rpc("bootstrap_super_admin", {
    p_user_id: userId,
    p_email: email,
  });

  if (error) {
    throw error;
  }

  return "created";
}

export async function getSuperAdminUserId(
  supabase: IDatabaseClient
): Promise<string | null> {
  const { data, error } = await supabase
    .from("platform_admins")
    .select("user_id")
    .eq("role", "super_admin")
    .maybeSingle();

  if (error) throw error;
  const userId = data?.user_id;
  return typeof userId === "string" ? userId : null;
}

export async function getUserMembershipCount(
  supabase: IDatabaseClient,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("memberships")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (error) throw error;
  return count ?? 0;
}

export async function getBootstrapProfile(
  supabase: IDatabaseClient,
  userId: string
): Promise<BootstrapProfileRow | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("email, is_banned, deleted_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function insertSuperAdminRow(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  const { error } = await supabase.from("platform_admins").insert({
    user_id: userId,
    role: "super_admin",
    accepted_at: new Date().toISOString(),
  });

  if (error) throw error;
}

export async function insertBootstrapAuditLog(
  supabase: IDatabaseClient,
  userId: string,
  email: string
): Promise<void> {
  const { error } = await supabase.from("admin_audit_logs").insert({
    admin_id: userId,
    action: "platform_admin.bootstrapped",
    target_type: "platform_admin",
    target_id: userId,
    target_label: email,
    reason: null,
    metadata: { email },
  });

  if (error) throw error;
}
