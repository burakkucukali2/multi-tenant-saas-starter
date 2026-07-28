import { parseRpcUserId } from "@lib/server/parse-rpc-user-id";
import type { PlatformRole } from "@lib/rbac/platform";
import type { PlatformAdminRemovalSnapshot } from "@modules/platform-admins/platform-admin-removal-snapshot";
import type {
  PlatformAdminInvite,
  PlatformAdminInviteListResult,
  PlatformAdminListResult,
} from "@modules/platform-admins/types";
import type { IDatabaseClient } from "@services/interfaces/database";

export async function adminListPlatformAdmins(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; search?: string; role?: string }
): Promise<PlatformAdminListResult> {
  const { data, error } = await supabase.rpc("admin_list_platform_admins", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
    p_search: params.search ?? null,
    p_role: params.role ?? null,
  });
  if (error) throw error;
  const result = data as PlatformAdminListResult;
  return { total: result.total ?? 0, admins: result.admins ?? [] };
}

export async function adminListPlatformAdminInvites(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; status?: string | null }
): Promise<PlatformAdminInviteListResult> {
  const { data, error } = await supabase.rpc("admin_list_platform_admin_invites", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
    p_status: params.status ?? null,
  });
  if (error) throw error;
  const result = data as PlatformAdminInviteListResult;
  return { total: result.total ?? 0, invites: result.invites ?? [] };
}

export async function createPlatformAdminInviteRPC(
  supabase: IDatabaseClient,
  input: {
    email: string;
    role: PlatformRole;
    token_hash: string;
    expires_at: string;
  }
): Promise<string> {
  const { data, error } = await supabase.rpc("create_platform_admin_invite", {
    p_email: input.email,
    p_role: input.role,
    p_token_hash: input.token_hash,
    p_expires_at: input.expires_at,
  });
  if (error) throw error;
  return data as string;
}

export async function getPlatformAdminInviteByTokenHash(
  supabase: IDatabaseClient,
  tokenHash: string
): Promise<PlatformAdminInvite | null> {
  const { data, error } = await supabase.rpc("get_platform_admin_invite_by_token_hash", {
    p_token_hash: tokenHash,
  });
  if (error) throw error;
  const rows = data as PlatformAdminInvite[] | null;
  return rows?.[0] ?? null;
}

export async function acceptPlatformAdminInviteRPC(
  supabase: IDatabaseClient,
  tokenHash: string
): Promise<void> {
  const { error } = await supabase.rpc("accept_platform_admin_invite", {
    p_token_hash: tokenHash,
  });
  if (error) throw error;
}

export async function acceptPendingPlatformAdminInviteRPC(
  supabase: IDatabaseClient
): Promise<boolean> {
  const { data, error } = await supabase.rpc("accept_pending_platform_admin_invite");
  if (error) throw error;
  return Boolean(data);
}

export async function revokePlatformAdminInviteRPC(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  const { error } = await supabase.rpc("revoke_platform_admin_invite", { p_invite_id: inviteId });
  if (error) throw error;
}

export async function deletePlatformAdminInviteRPC(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  const { error } = await supabase.rpc("delete_platform_admin_invite", { p_invite_id: inviteId });
  if (error) throw error;
}

export async function resendPlatformAdminInviteRPC(
  supabase: IDatabaseClient,
  inviteId: string,
  newTokenHash: string,
  expiresAt: string
): Promise<void> {
  const { error } = await supabase.rpc("resend_platform_admin_invite", {
    p_invite_id: inviteId,
    p_new_token_hash: newTokenHash,
    p_expires_at: expiresAt,
  });
  if (error) throw error;
}

export async function deleteExpiredPlatformAdminInvitesRPC(
  supabase: IDatabaseClient
): Promise<number> {
  const { data, error } = await supabase.rpc("delete_expired_platform_admin_invites");
  if (error) throw error;
  return (data as number) ?? 0;
}

export async function updatePlatformAdminRoleRPC(
  supabase: IDatabaseClient,
  adminId: string,
  role: PlatformRole
): Promise<void> {
  const { error } = await supabase.rpc("admin_update_platform_admin_role", {
    p_admin_id: adminId,
    p_role: role,
  });
  if (error) throw error;
}

export async function disablePlatformAdminRPC(
  supabase: IDatabaseClient,
  adminId: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_disable_platform_admin", { p_admin_id: adminId });
  if (error) throw error;
}

export async function enablePlatformAdminRPC(
  supabase: IDatabaseClient,
  adminId: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_enable_platform_admin", { p_admin_id: adminId });
  if (error) throw error;
}

export async function getPlatformAdminRemovalSnapshot(
  supabase: IDatabaseClient,
  adminId: string
): Promise<PlatformAdminRemovalSnapshot | null> {
  const { data: admin, error: adminError } = await supabase
    .from("platform_admins")
    .select(
      "id, user_id, role, created_by, invited_by, accepted_at, disabled_at, created_at"
    )
    .eq("id", adminId)
    .maybeSingle();
  if (adminError) throw adminError;
  if (!admin) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, avatar_url, two_factor_enabled, is_banned, banned_at, banned_by, ban_reason, deleted_at, created_at"
    )
    .eq("id", admin.user_id)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) return null;

  return {
    platformAdmin: admin as PlatformAdminRemovalSnapshot["platformAdmin"],
    profile: profile as PlatformAdminRemovalSnapshot["profile"],
  };
}

export async function removePlatformAdminRPC(
  supabase: IDatabaseClient,
  adminId: string,
  actorId: string,
  reason?: string
): Promise<string> {
  const { data, error } = await supabase.rpc("admin_remove_platform_admin", {
    p_admin_id: adminId,
    p_actor_id: actorId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
  return parseRpcUserId(data);
}
