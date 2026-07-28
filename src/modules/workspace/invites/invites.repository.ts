import type { Invite, InviteWithInviter } from "@modules/workspace/invites/invites.types";
import type { IDatabaseClient } from "@services/interfaces/database";

import type { Role } from "@lib/rbac/types";

// ─── Reads ────────────────────────────────────────────────────────────────────

export async function getInviteByToken(
  supabase: IDatabaseClient,
  token: string
): Promise<Invite | null> {
  const { data, error } = await supabase.rpc("get_invite_by_token", { p_token: token });

  if (error) throw error;
  if (!data || (data as Invite[]).length === 0) return null;
  return (data as Invite[])[0];
}

export async function getInviteById(
  supabase: IDatabaseClient,
  id: string
): Promise<Invite | null> {
  const { data, error } = await supabase.from("invites").select("*").eq("id", id).maybeSingle();

  if (error) throw error;
  return data as Invite | null;
}

export async function getWorkspaceInvites(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<InviteWithInviter[]> {
  const { data, error } = await supabase
    .from("invites")
    .select(
      `
      *,
      inviter:profiles!invites_invited_by_fkey(full_name, email)
      `
    )
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (
    (data ?? []) as (Invite & { inviter: { full_name: string | null; email: string } | null })[]
  ).map(row => ({
    ...row,
    inviter_name: row.inviter?.full_name ?? null,
    inviter_email: row.inviter?.email ?? null,
    computedStatus: row.status,
  })) as unknown as InviteWithInviter[];
}

export async function createInviteRPC(
  supabase: IDatabaseClient,
  data: {
    workspace_id: string;
    email: string;
    role: Role;
    token: string;
    expires_at: string;
  }
): Promise<string> {
  const { data: inviteId, error } = await supabase.rpc("create_invite", {
    p_workspace_id: data.workspace_id,
    p_email: data.email,
    p_role: data.role,
    p_token: data.token,
    p_expires_at: data.expires_at,
  });

  if (error) throw error;
  return inviteId as string;
}

export async function acceptInviteRPC(
  supabase: IDatabaseClient,
  token: string
): Promise<void> {
  const { error } = await supabase.rpc("accept_invite", { p_token: token });
  if (error) throw error;
}

export async function revokeInviteRPC(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  const { error } = await supabase.rpc("revoke_invite", { p_invite_id: inviteId });
  if (error) throw error;
}

export async function deleteInviteRPC(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  const { error } = await supabase.rpc("delete_invite", { p_invite_id: inviteId });
  if (error) throw error;
}

export async function resendInviteRPC(
  supabase: IDatabaseClient,
  inviteId: string,
  newToken: string,
  expiresAt: string
): Promise<void> {
  const { error } = await supabase.rpc("resend_invite", {
    p_invite_id: inviteId,
    p_new_token: newToken,
    p_expires_at: expiresAt,
  });
  if (error) throw error;
}

export async function cleanupExpiredInvitesRPC(
  supabase: IDatabaseClient
): Promise<number> {
  const { data, error } = await supabase.rpc("cleanup_expired_invites");
  if (error) throw error;
  return data as number;
}

export async function hasPendingInvite(
  supabase: IDatabaseClient,
  email: string,
  workspaceId: string
): Promise<boolean> {
  const { count, error } = await supabase
    .from("invites")
    .select("id", { count: "exact", head: true })
    .eq("email", email.toLowerCase().trim())
    .eq("workspace_id", workspaceId)
    .eq("status", "pending");

  if (error) throw error;
  return (count ?? 0) > 0;
}

export async function hasWorkspaceMemberByEmail(
  supabase: IDatabaseClient,
  email: string,
  workspaceId: string
): Promise<boolean> {
  const { count, error } = await supabase
    .from("memberships")
    .select("user_id, profiles!inner(email)", { count: "exact", head: true })
    .eq("workspace_id", workspaceId)
    .eq("profiles.email", email.toLowerCase().trim());

  if (error) throw error;
  return (count ?? 0) > 0;
}
