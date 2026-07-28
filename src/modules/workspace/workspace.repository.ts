import type { NonOwnerRole, Role } from "@lib/rbac/types";
import { MemberRow, Workspace, WorkspaceRow } from "@modules/workspace/types";
import type { IDatabaseClient } from "@services/interfaces/database";

type MembershipWithWorkspace = {
  user_id: string;
  role: Role;
  workspace: Workspace;
};

const WORKSPACE_SELECT = "id, name, slug";

export async function createWorkspaceRPC(
  supabase: IDatabaseClient,
  name: string,
  slug: string
) {
  const { data, error } = await supabase.rpc("create_workspace", {
    workspace_name: name,
    workspace_slug: slug,
  });

  if (error) throw error;
  return data as string;
}

export async function deleteWorkspaceRPC(supabase: IDatabaseClient, workspaceId: string) {
  const { error } = await supabase.rpc("delete_workspace", {
    p_workspace_id: workspaceId,
  });
  if (error) throw error;
}

export async function getUserWorkspaces(
  supabase: IDatabaseClient,
  userId: string
): Promise<Workspace[]> {
  const { data, error } = await supabase
    .from("memberships")
    .select(`workspace:workspaces(${WORKSPACE_SELECT})`)
    .eq("user_id", userId)
    .eq("workspaces.is_banned", false);

  if (error) throw error;

  const rows = (data ?? []) as WorkspaceRow[];
  return rows.map(r => r.workspace).filter((w): w is Workspace => Boolean(w));
}

export async function updateWorkspaceName(
  supabase: IDatabaseClient,
  workspaceId: string,
  name: string
) {
  const { error } = await supabase.from("workspaces").update({ name }).eq("id", workspaceId);

  if (error) throw error;
}

export async function getWorkspaceMembers(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<MemberRow[]> {
  const { data, error } = await supabase
    .from("memberships")
    .select(
      `
      id,
      user_id,
      role,
      created_at,
      profile:profiles!left(email, full_name, avatar_url)
    `
    )
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as MemberRow[];
}

export async function getWorkspaceBySlug(
  supabase: IDatabaseClient,
  userId: string,
  slug: string
): Promise<MembershipWithWorkspace | null> {
  const { data, error } = await supabase
    .from("memberships")
    .select(
      `
      user_id,
      role,
      workspace:workspaces!inner(id, name, slug)
    `
    )
    .eq("user_id", userId)
    .eq("workspace.slug", slug)
    .eq("workspace.is_banned", false)
    .maybeSingle();

  if (error) throw error;
  return data as MembershipWithWorkspace | null;
}

export async function getMembershipById(supabase: IDatabaseClient, membershipId: string) {
  const { data, error } = await supabase
    .from("memberships")
    .select("id, user_id, role, workspace_id")
    .eq("id", membershipId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateMemberRole(
  supabase: IDatabaseClient,
  membershipId: string,
  role: NonOwnerRole
) {
  const { error } = await supabase.from("memberships").update({ role }).eq("id", membershipId);

  if (error) throw error;
}

export async function removeMember(supabase: IDatabaseClient, membershipId: string) {
  const { error } = await supabase.from("memberships").delete().eq("id", membershipId);

  if (error) throw error;
}
