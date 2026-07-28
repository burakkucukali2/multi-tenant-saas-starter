import { normalizeAuthEmail } from "@lib/auth/normalize-email";
import { isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import { buildPlatformInviteAcceptPath } from "@lib/invite/platform-invite-path";
import { profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { hardDeleteUserWithAuth } from "@lib/server/hard-delete-user-with-auth";
import { rollbackPlatformAdminRemoval } from "@lib/server/rollback-platform-admin-removal";
import type { PlatformRole } from "@lib/rbac/platform";
import { generateInviteToken, getInviteExpiry, hashInviteToken } from "@lib/invite-token";
import { createServiceRoleDatabaseClient } from "@services/index";

import {
  acceptPendingPlatformAdminInviteRPC,
  acceptPlatformAdminInviteRPC,
  adminListPlatformAdminInvites,
  adminListPlatformAdmins,
  createPlatformAdminInviteRPC,
  deletePlatformAdminInviteRPC,
  deleteExpiredPlatformAdminInvitesRPC,
  disablePlatformAdminRPC,
  enablePlatformAdminRPC,
  getPlatformAdminInviteByTokenHash,
  getPlatformAdminRemovalSnapshot,
  removePlatformAdminRPC,
  resendPlatformAdminInviteRPC,
  revokePlatformAdminInviteRPC,
  updatePlatformAdminRoleRPC,
} from "@modules/platform-admins/platform-admins.repository";
import { throwPlatformAdminServiceError } from "@modules/platform-admins/platform-admin-errors";
import type {
  PlatformAdminInvite,
  PlatformAdminInviteWithComputed,
  PlatformAdminListResult,
} from "@modules/platform-admins/types";
import type { IDatabaseClient } from "@services/interfaces/database";

export function computePlatformInviteStatus(
  invite: Pick<PlatformAdminInvite, "status" | "expires_at">
): PlatformAdminInvite["status"] {
  if (invite.status !== "pending") return invite.status;
  if (new Date(invite.expires_at) < new Date()) return "expired";
  return "pending";
}

export async function listPlatformAdminsService(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; search?: string; role?: string }
): Promise<PlatformAdminListResult> {
  return adminListPlatformAdmins(supabase, params);
}

export async function listPlatformAdminInvitesService(
  supabase: IDatabaseClient,
  params?: { limit?: number; offset?: number; status?: string | null }
): Promise<PlatformAdminInviteWithComputed[]> {
  const result = await adminListPlatformAdminInvites(supabase, params ?? {});
  return result.invites.map(invite => ({
    ...invite,
    computedStatus: computePlatformInviteStatus(invite),
  }));
}

export async function invitePlatformAdminService(
  supabase: IDatabaseClient,
  input: {
    email: string;
    role: PlatformRole;
  }
): Promise<{ inviteId: string; token: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isSuperAdminDesignatedEmail(normalizedEmail)) {
    throw new Error("SUPER_ADMIN_EMAIL_RESERVED");
  }

  const token = generateInviteToken();
  const tokenHash = hashInviteToken(token);
  const expiresAt = getInviteExpiry().toISOString();

  try {
    const inviteId = await createPlatformAdminInviteRPC(supabase, {
      email: normalizedEmail,
      role: input.role,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });
    return { inviteId, token };
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function validatePlatformAdminInviteTokenService(
  supabase: IDatabaseClient,
  token: string
): Promise<PlatformAdminInviteWithComputed> {
  const invite = await getPlatformAdminInviteByTokenHash(supabase, hashInviteToken(token));
  if (!invite) throw new Error("INVITE_NOT_FOUND");
  return { ...invite, computedStatus: computePlatformInviteStatus(invite) };
}

export async function assertPendingPlatformInviteEmailService(
  supabase: IDatabaseClient,
  token: string,
  email: string
): Promise<PlatformAdminInviteWithComputed> {
  if (isSuperAdminDesignatedEmail(email)) {
    throw new Error("SUPER_ADMIN_EMAIL_RESERVED");
  }

  const invite = await validatePlatformAdminInviteTokenService(supabase, token);
  if (invite.computedStatus !== "pending") {
    throw new Error(invite.computedStatus === "expired" ? "INVITE_EXPIRED" : "INVITE_INVALID");
  }
  const normalizedSubmitted = normalizeAuthEmail(email);
  const normalizedInvite = normalizeAuthEmail(invite.email);
  if (!normalizedSubmitted || !normalizedInvite || normalizedSubmitted !== normalizedInvite) {
    throw new Error("EMAIL_MISMATCH");
  }
  return invite;
}

export function buildPlatformInviteAcceptNext(token: string): string {
  return buildPlatformInviteAcceptPath(token);
}

export async function acceptPlatformAdminInviteService(
  supabase: IDatabaseClient,
  token: string
): Promise<void> {
  try {
    await acceptPlatformAdminInviteRPC(supabase, hashInviteToken(token));
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function hasPendingPlatformAdminInviteByEmail(email: string): Promise<boolean> {
  const normalized = normalizeAuthEmail(email);
  if (!normalized) return false;

  const adminSupabase = createServiceRoleDatabaseClient();
  const { data, error } = await adminSupabase
    .from("platform_admin_invites")
    .select("id")
    .eq("email", normalized)
    .eq("status", "pending")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (error) throw error;
  return data !== null;
}

export async function acceptPendingPlatformAdminInviteService(
  supabase: IDatabaseClient
): Promise<boolean> {
  try {
    return await acceptPendingPlatformAdminInviteRPC(supabase);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function resolvePendingPlatformInviteService(
  supabase: IDatabaseClient,
  userId: string,
  authEmail: string
): Promise<boolean> {
  const normalized = normalizeAuthEmail(authEmail);
  if (!normalized) return false;
  if (!(await hasPendingPlatformAdminInviteByEmail(normalized))) return false;
  if (await profileNeedsPlatformOnboarding(supabase, userId)) return false;
  return acceptPendingPlatformAdminInviteService(supabase);
}

export async function updatePlatformAdminRoleService(
  supabase: IDatabaseClient,
  adminId: string,
  role: PlatformRole
): Promise<void> {
  try {
    await updatePlatformAdminRoleRPC(supabase, adminId, role);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function disablePlatformAdminService(
  supabase: IDatabaseClient,
  adminId: string
): Promise<void> {
  try {
    await disablePlatformAdminRPC(supabase, adminId);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function enablePlatformAdminService(
  supabase: IDatabaseClient,
  adminId: string
): Promise<void> {
  try {
    await enablePlatformAdminRPC(supabase, adminId);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function removePlatformAdminService(
  supabase: IDatabaseClient,
  adminId: string,
  actorId: string,
  reason?: string
): Promise<void> {
  const snapshot = await getPlatformAdminRemovalSnapshot(supabase, adminId);

  try {
    await hardDeleteUserWithAuth(async () => {
      try {
        return await removePlatformAdminRPC(supabase, adminId, actorId, reason);
      } catch (err: unknown) {
        throwPlatformAdminServiceError(err, "ADMIN_REMOVE_FAILED");
      }
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === "AUTH_USER_DELETE_FAILED") {
      if (snapshot) {
        await rollbackPlatformAdminRemoval(snapshot).catch(rollbackErr => {
          console.error("[removePlatformAdminService] rollback failed:", rollbackErr);
        });
      }
      throw err;
    }
    throwPlatformAdminServiceError(err, "ADMIN_REMOVE_FAILED");
  }
}

export async function revokePlatformAdminInviteService(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  try {
    await revokePlatformAdminInviteRPC(supabase, inviteId);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function deletePlatformAdminInviteService(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<void> {
  try {
    await deletePlatformAdminInviteRPC(supabase, inviteId);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}

export async function resendPlatformAdminInviteService(
  supabase: IDatabaseClient,
  inviteId: string
): Promise<string> {
  const newToken = generateInviteToken();
  const newTokenHash = hashInviteToken(newToken);
  const expiresAt = getInviteExpiry().toISOString();
  try {
    await resendPlatformAdminInviteRPC(supabase, inviteId, newTokenHash, expiresAt);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
  return newToken;
}

export async function deleteExpiredPlatformAdminInvitesService(
  supabase: IDatabaseClient
): Promise<number> {
  try {
    return await deleteExpiredPlatformAdminInvitesRPC(supabase);
  } catch (err: unknown) {
    throwPlatformAdminServiceError(err);
  }
}
