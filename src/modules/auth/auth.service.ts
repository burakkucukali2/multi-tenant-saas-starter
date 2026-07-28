import { normalizeAuthEmail } from "@lib/auth/normalize-email";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import type { IAuthService } from "@services/interfaces/auth";
import type { IDatabaseClient } from "@services/interfaces/database";
import type { AuthUser } from "@services/interfaces/types";

import { getProfileAccountStatus, getProfileById, upsertProfile } from "./auth.repository";
import type { AppUser } from "./types/app-user";

export { getProfileById } from "./auth.repository";

export type AuthSessionBootstrap = {
  user: AppUser | null;
};

function mapAuthUser(user: AuthUser, isPlatformAdmin: boolean): AppUser {
  const fullName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : undefined;
  return {
    id: user.id,
    email: user.email ?? undefined,
    full_name: fullName,
    is_platform_admin: isPlatformAdmin,
  };
}

export async function getSessionPlatformAdminBootstrap(
  auth: IAuthService,
  db: IDatabaseClient
): Promise<AuthSessionBootstrap> {
  const { data, error } = await auth.getUser();
  if (error || !data?.user) {
    return { user: null };
  }
  const admin = await isPlatformAdmin(db, data.user.id);
  return { user: mapAuthUser(data.user, admin) };
}

export type ProfileAccountStatus = "active" | "banned" | "deleted" | "missing";

export async function getProfileAccountStatusService(
  db: IDatabaseClient,
  userId: string
): Promise<ProfileAccountStatus> {
  const profile = await getProfileAccountStatus(db, userId);
  if (!profile) return "missing";
  if (profile.deleted_at !== null) return "deleted";
  if (profile.is_banned) return "banned";
  return "active";
}

export async function completeProfileService(
  db: IDatabaseClient,
  userId: string,
  email: string,
  fullName: string
) {
  await upsertProfile(db, { id: userId, email, full_name: fullName });
}

export async function updateProfileService(
  db: IDatabaseClient,
  userId: string,
  fullName: string
) {
  await upsertProfile(db, { id: userId, full_name: fullName });
}

export async function profileNeedsPlatformOnboarding(
  db: IDatabaseClient,
  userId: string
): Promise<boolean> {
  const profile = await getProfileById(db, userId);
  const fullName = profile?.full_name;
  return typeof fullName !== "string" || !fullName.trim();
}

export async function ensureAuthProfileService(
  db: IDatabaseClient,
  userId: string,
  authEmail: string | undefined
): Promise<void> {
  const normalized = normalizeAuthEmail(authEmail);
  if (!normalized) return;
  const profile = await getProfileById(db, userId);
  if (profile) return;
  await upsertProfile(db, { id: userId, email: normalized });
}
