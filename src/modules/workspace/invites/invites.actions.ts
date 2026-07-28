"use server";

import { requirePermission } from "@lib/rbac/index";
import type { Role } from "@lib/rbac/types";
import { getActiveLocale } from "@lib/i18n/locale";
import { createRequestContext } from "@lib/server/context";
import { createServerDatabaseClient } from "@services/server";
import { normalizeInviteErrorCode, type InviteErrorCode } from "./invite-errors";

import {
  acceptInviteService,
  cleanupExpiredInvitesService,
  deleteInviteService,
  getInvitesService,
  inviteMemberService,
  resendInviteService,
  revokeInviteService,
  validateInviteTokenService,
} from "./invites.service";

export type InviteActionResult = { error: InviteErrorCode } | null;

function inviteActionError(err: unknown): InviteActionResult {
  return { error: normalizeInviteErrorCode(err) };
}

async function getInviterName(
  supabase: Awaited<ReturnType<typeof createServerDatabaseClient>>,
  userId: string
): Promise<string> {
  const { data } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", userId)
    .single();
  const fullName = typeof data?.full_name === "string" ? data.full_name : undefined;
  const email = typeof data?.email === "string" ? data.email : undefined;
  return fullName ?? email ?? "A team member";
}

export async function inviteMemberAction(
  slug: string,
  email: string,
  role: Role
): Promise<InviteActionResult> {
  try {
    const locale = await getActiveLocale();
    const { supabase, user, membership } = await createRequestContext(slug);
    requirePermission(membership.role as Role, "member:invite");

    // Role-cap: application-layer guard in addition to the DB RPC check.
    // Admins cannot assign roles >= their own (owner).
    if (membership.role === "admin" && role === "owner") {
      throw new Error("FORBIDDEN");
    }

    const inviterName = await getInviterName(supabase, user.id);

    await inviteMemberService(supabase, {
      workspaceId: membership.workspace.id,
      workspaceName: membership.workspace.name,
      email,
      role,
      inviterName,
      locale,
    });

    return null;
  } catch (err) {
    return inviteActionError(err);
  }
}

export async function getInvitesAction(slug: string) {
  const { supabase, membership: workspace } = await createRequestContext(slug);
  return getInvitesService(supabase, workspace.workspace.id);
}

export async function revokeInviteAction(
  slug: string,
  inviteId: string
): Promise<InviteActionResult> {
  try {
    const { supabase, membership: workspace } = await createRequestContext(slug);
    requirePermission(workspace.role as Role, "member:invite");
    // The revoke_invite RPC additionally allows the original inviter to revoke.
    await revokeInviteService(supabase, inviteId);
    return null;
  } catch (err) {
    return inviteActionError(err);
  }
}

export async function deleteInviteAction(
  slug: string,
  inviteId: string
): Promise<InviteActionResult> {
  try {
    const { supabase, membership: workspace } = await createRequestContext(slug);
    requirePermission(workspace.role as Role, "archived:delete");
    await deleteInviteService(supabase, inviteId);
    return null;
  } catch (err) {
    return inviteActionError(err);
  }
}

export async function resendInviteAction(
  slug: string,
  inviteId: string
): Promise<InviteActionResult> {
  try {
    const locale = await getActiveLocale();
    const { supabase, user, membership: workspace } = await createRequestContext(slug);
    requirePermission(workspace.role as Role, "member:invite");

    const inviterName = await getInviterName(supabase, user.id);

    await resendInviteService(supabase, inviteId, workspace.workspace.name, inviterName, locale);
    return null;
  } catch (err) {
    return inviteActionError(err);
  }
}

// Called from the accept page — the user is authenticated at this point.
export async function acceptInviteAction(token: string): Promise<InviteActionResult> {
  try {
    const { supabase } = await createRequestContext();
    await acceptInviteService(supabase, token);
    return null;
  } catch (err) {
    return inviteActionError(err);
  }
}

// Called from the accept page server component to pre-render the initial state.
// Uses the authenticated client so RLS is applied.
export async function validateInviteTokenAction(token: string) {
  const supabase = await createServerDatabaseClient();
  return validateInviteTokenService(supabase, token);
}

// Cron / background job entrypoint.
export async function cleanupExpiredInvitesAction(): Promise<number> {
  const supabase = await createServerDatabaseClient();
  return cleanupExpiredInvitesService(supabase);
}
