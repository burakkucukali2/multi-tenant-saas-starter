import { requirePermission } from "@lib/rbac";
import type { Role } from "@lib/rbac/types";
import type { NonOwnerRole } from "@lib/rbac/types";
import { generateWorkspaceSlug } from "@lib/slug";
import {
  createWorkspaceRPC,
  deleteWorkspaceRPC,
  getMembershipById,
  getUserWorkspaces,
  getWorkspaceMembers,
  removeMember,
  updateMemberRole,
  updateWorkspaceName,
} from "@modules/workspace/workspace.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

export async function createWorkspaceService(supabase: IDatabaseClient, name: string) {
  const slug = generateWorkspaceSlug(name);
  const workspaceId = await createWorkspaceRPC(supabase, name, slug);
  return { id: workspaceId, slug };
}

export async function deleteWorkspaceService(
  supabase: IDatabaseClient,
  workspaceId: string
) {
  await deleteWorkspaceRPC(supabase, workspaceId);
}

export async function getUserWorkspacesService(supabase: IDatabaseClient, userId: string) {
  return getUserWorkspaces(supabase, userId);
}

export async function userHasWorkspace(
  supabase: IDatabaseClient,
  userId: string
): Promise<boolean> {
  const workspaces = await getUserWorkspaces(supabase, userId);
  return workspaces.length > 0;
}

export async function updateWorkspaceNameService(
  supabase: IDatabaseClient,
  workspaceId: string,
  name: string
) {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Workspace name cannot be empty");

  await updateWorkspaceName(supabase, workspaceId, trimmed);
}

export async function getWorkspaceMembersService(
  supabase: IDatabaseClient,
  workspaceId: string
) {
  return getWorkspaceMembers(supabase, workspaceId);
}

export async function updateMemberRoleService(
  supabase: IDatabaseClient,
  workspaceId: string,
  membershipId: string,
  role: NonOwnerRole
) {
  const membership = await getMembershipById(supabase, membershipId);

  if (!membership || membership.workspace_id !== workspaceId) {
    throw new Error("Membership not found");
  }

  await updateMemberRole(supabase, membershipId, role);
}

export async function removeMemberService(
  supabase: IDatabaseClient,
  params: {
    membershipId: string;
    currentUserId: string;
    currentUserRole: Role;
    workspaceId: string;
  }
) {
  const membership = await getMembershipById(supabase, params.membershipId);

  if (!membership || membership.workspace_id !== params.workspaceId) {
    throw new Error("Membership not found");
  }

  const isSelf = membership.user_id === params.currentUserId;

  if (isSelf && membership.role === "owner") {
    throw new Error("Owner cannot leave workspace");
  }

  if (!isSelf) {
    requirePermission(params.currentUserRole, "member:remove");
  }

  await removeMember(supabase, params.membershipId);
}
