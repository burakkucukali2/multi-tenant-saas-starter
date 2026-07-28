import {
  acceptInviteRPC,
  cleanupExpiredInvitesRPC,
  createInviteRPC,
  getInviteById,
  getInviteByToken,
  getWorkspaceInvites,
  hasPendingInvite,
  hasWorkspaceMemberByEmail,
  deleteInviteRPC,
  resendInviteRPC,
  revokeInviteRPC,
} from "@modules/workspace/invites/invites.repository";
import { normalizeInviteErrorCode } from "@modules/workspace/invites/invite-errors";
import type {
  Invite,
  InviteStatus,
  InviteWithComputed,
  InviteWithInviter,
} from "@modules/workspace/invites/invites.types";
import type { IDatabaseClient } from "@services/interfaces/database";

import { isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import { sendInviteEmail } from "@lib/email/resend";
import { generateInviteToken, getInviteExpiry } from "@lib/invite-token";
import { Role } from "@lib/rbac/types";

export function computeInviteStatus(invite: Pick<Invite, "status" | "expires_at">): InviteStatus {
  if (invite.status !== "pending") return invite.status;
  if (new Date(invite.expires_at) < new Date()) return "expired";
  return "pending";
}

export function mapInviteError(raw: string): string {
  return normalizeInviteErrorCode(raw);
}

export async function inviteMemberService(
  supabase: IDatabaseClient,
  {
    workspaceId,
    workspaceName,
    email,
    role,
    inviterName,
    locale,
  }: {
    workspaceId: string;
    workspaceName: string;
    email: string;
    role: Role;
    inviterName: string;
    locale?: string;
  }
): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();

  if (isSuperAdminDesignatedEmail(normalizedEmail)) {
    throw new Error("PLATFORM_ADMIN_CANNOT_JOIN_WORKSPACE");
  }

  const alreadyPending = await hasPendingInvite(supabase, normalizedEmail, workspaceId);
  if (alreadyPending) {
    throw new Error("INVITE_ALREADY_PENDING");
  }

  const alreadyMember = await hasWorkspaceMemberByEmail(supabase, normalizedEmail, workspaceId);
  if (alreadyMember) {
    throw new Error("ALREADY_MEMBER");
  }

  const token = generateInviteToken();
  const expiresAt = getInviteExpiry().toISOString();

  let inviteId: string;
  try {
    inviteId = await createInviteRPC(supabase, {
      workspace_id: workspaceId,
      email: normalizedEmail,
      role,
      token,
      expires_at: expiresAt,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(mapInviteError(msg));
  }

  await sendInviteEmail({
    to: normalizedEmail,
    inviterName,
    workspaceName: workspaceName,
    token,
    locale,
  });

  return inviteId;
}

export async function getInvitesService(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<InviteWithInviter[]> {
  const invites = await getWorkspaceInvites(supabase, workspaceId);
  return invites.map(inv => ({ ...inv, computedStatus: computeInviteStatus(inv) }));
}

export async function revokeInviteService(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  try {
    await revokeInviteRPC(supabase, inviteId);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(mapInviteError(msg));
  }
}

export async function deleteInviteService(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  try {
    await deleteInviteRPC(supabase, inviteId);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(mapInviteError(msg));
  }
}

export async function resendInviteService(
  supabase: IDatabaseClient,
  inviteId: string,
  workspaceName: string,
  inviterName: string,
  locale?: string
): Promise<void> {
  const newToken = generateInviteToken();
  const expiresAt = getInviteExpiry().toISOString();
  const invite = await getInviteById(supabase, inviteId);

  if (!invite?.email) throw new Error("INVITE_NOT_FOUND");

  const alreadyMember = await hasWorkspaceMemberByEmail(
    supabase,
    invite.email,
    invite.workspace_id
  );
  if (alreadyMember) {
    throw new Error("ALREADY_MEMBER");
  }

  try {
    await resendInviteRPC(supabase, inviteId, newToken, expiresAt);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(mapInviteError(msg));
  }

  await sendInviteEmail({
    to: invite.email,
    inviterName,
    workspaceName: workspaceName,
    token: newToken,
    locale,
  });
}

export async function acceptInviteService(
  supabase: IDatabaseClient,
  token: string
): Promise<void> {
  try {
    await acceptInviteRPC(supabase, token);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(mapInviteError(msg));
  }
}

export async function validateInviteTokenService(
  supabase: IDatabaseClient,
  token: string
): Promise<InviteWithComputed> {
  const invite = await getInviteByToken(supabase, token);
  if (!invite) throw new Error("INVITE_NOT_FOUND");
  const computedStatus = computeInviteStatus(invite);
  return { ...invite, computedStatus };
}

export async function cleanupExpiredInvitesService(
  supabase: IDatabaseClient
): Promise<number> {
  return cleanupExpiredInvitesRPC(supabase);
}
