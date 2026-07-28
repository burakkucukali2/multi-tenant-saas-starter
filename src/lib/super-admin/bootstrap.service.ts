import {
  getSuperAdminEmail,
  isSuperAdminDesignatedEmail,
} from "@lib/super-admin/config";
import {
  bootstrapSuperAdminRPC,
  getBootstrapProfile,
  getSuperAdminUserId,
  getUserMembershipCount,
  insertBootstrapAuditLog,
  insertSuperAdminRow,
} from "@lib/super-admin/bootstrap.repository";
import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";

export type TryBootstrapSuperAdminResult = "bootstrapped" | "skipped" | "conflict";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function bootstrapSuperAdminWithAuditFallback(
  supabase: IDatabaseClient,
  userId: string,
  email: string
): Promise<void> {
  const normalizedEmail = normalizeEmail(email);
  const membershipCount = await getUserMembershipCount(supabase, userId);

  if (membershipCount > 0) {
    throw new Error("SUPER_ADMIN_CANNOT_HAVE_MEMBERSHIPS");
  }

  const profile = await getBootstrapProfile(supabase, userId);
  if (!profile) throw new Error("PROFILE_NOT_FOUND");
  if (normalizeEmail(profile.email ?? "") !== normalizedEmail) {
    throw new Error("SUPER_ADMIN_EMAIL_MISMATCH");
  }
  if (profile.is_banned) throw new Error("USER_BANNED");
  if (profile.deleted_at) throw new Error("USER_DELETED");

  await insertSuperAdminRow(supabase, userId);
  await insertBootstrapAuditLog(supabase, userId, normalizedEmail);
}

export async function tryBootstrapSuperAdminService(
  userId: string,
  email: string | null | undefined
): Promise<TryBootstrapSuperAdminResult> {
  const designatedEmail = getSuperAdminEmail();
  if (!designatedEmail) return "skipped";
  if (!isSuperAdminDesignatedEmail(email)) return "skipped";

  const adminDb = createServiceRoleDatabaseClient();
  const existingSuperAdminId = await getSuperAdminUserId(adminDb);

  if (existingSuperAdminId) {
    if (existingSuperAdminId === userId) return "skipped";
    return "conflict";
  }

  try {
    await bootstrapSuperAdminRPC(adminDb, userId, designatedEmail);
    return "bootstrapped";
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes("SUPER_ADMIN_ALREADY_BOOTSTRAPPED")) {
      const currentId = await getSuperAdminUserId(adminDb);
      if (currentId === userId) return "skipped";
      return "conflict";
    }
    if (message.includes("audit actor required")) {
      await bootstrapSuperAdminWithAuditFallback(adminDb, userId, designatedEmail);
      return "bootstrapped";
    }
    throw err;
  }
}
