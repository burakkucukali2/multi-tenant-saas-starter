"use server";

import { requirePermission } from "@lib/rbac";
import type { Role } from "@lib/rbac/types";
import type { NonOwnerRole } from "@lib/rbac/types";
import { createRequestContext } from "@lib/server/context";
import { AppError } from "@lib/server/errors";
import {
  deleteWorkspaceService,
  getWorkspaceMembersService,
  removeMemberService,
  updateMemberRoleService,
  updateWorkspaceNameService,
  userHasWorkspace,
} from "@modules/workspace/workspace.service";

export type CheckHasWorkspaceResult =
  | { ok: true; hasWorkspace: boolean }
  | { ok: false; sessionInvalid: true };

export async function checkHasWorkspaceAction(): Promise<CheckHasWorkspaceResult> {
  try {
    const { supabase, user } = await createRequestContext();
    const hasWorkspace = await userHasWorkspace(supabase, user.id);
    return { ok: true, hasWorkspace };
  } catch (err) {
    if (
      err instanceof AppError &&
      (err.status === 401 ||
        err.code === "ACCOUNT_DELETED" ||
        err.code === "ACCOUNT_BANNED")
    ) {
      return { ok: false, sessionInvalid: true };
    }
    throw err;
  }
}

export async function deleteWorkspaceAction(slug: string, workspaceId: string) {
  const { supabase, membership } = await createRequestContext(slug);
  requirePermission(membership.role as Role, "workspace:delete");

  await deleteWorkspaceService(supabase, workspaceId);
}

export async function updateWorkspaceNameAction(slug: string, workspaceId: string, name: string) {
  const { supabase, membership } = await createRequestContext(slug);

  requirePermission(membership.role as Role, "workspace:update");
  await updateWorkspaceNameService(supabase, workspaceId, name);
}

export async function updateMemberRoleAction(
  slug: string,
  membershipId: string,
  role: NonOwnerRole
) {
  const { supabase, membership } = await createRequestContext(slug);

  requirePermission(membership.role as Role, "member:updateRole");
  await updateMemberRoleService(supabase, membership.workspace.id, membershipId, role);
}

export async function getMembersAction(slug: string) {
  const { supabase, membership } = await createRequestContext(slug);
  return getWorkspaceMembersService(supabase, membership.workspace.id);
}

export async function removeMemberAction(slug: string, membershipId: string) {
  const { supabase, user, membership } = await createRequestContext(slug);

  await removeMemberService(supabase, {
    membershipId,
    currentUserId: user.id,
    currentUserRole: membership.role,
    workspaceId: membership.workspace.id,
  });
}
