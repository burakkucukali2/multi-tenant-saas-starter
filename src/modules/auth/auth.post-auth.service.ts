import type { AppLocale } from "@lib/i18n/locale";
import { isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import { isSuperAdminBoundUser } from "@lib/super-admin/bound";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import {
  PLATFORM_ONBOARDING_PATH,
  TENANT_ONBOARDING_PATH,
  type PostAuthDestinationPath,
} from "@modules/auth/auth.constants";
import { profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { hasPendingPlatformAdminInviteByEmail } from "@modules/platform-admins/platform-admins.service";
import { getUserWorkspaces } from "@modules/workspace/workspace.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

export {
  PLATFORM_ONBOARDING_PATH,
  TENANT_ONBOARDING_PATH,
  type PostAuthDestinationPath,
} from "@modules/auth/auth.constants";

export function isPlatformInviteAcceptPath(path: string): boolean {
  return path.includes("type=platform") && path.includes("token=");
}

export async function isPlatformBoundUser(
  supabase: IDatabaseClient,
  userId: string,
  email: string | undefined
): Promise<boolean> {
  if (await isPlatformAdmin(supabase, userId)) return true;
  if (await isSuperAdminBoundUser(supabase, userId, email)) return true;
  if (!email) return false;
  return hasPendingPlatformAdminInviteByEmail(email);
}

export async function resolvePostAuthDestination(
  supabase: IDatabaseClient,
  userId: string,
  email: string | undefined,
  locale: AppLocale
): Promise<PostAuthDestinationPath> {
  void locale;

  const isAdmin = await isPlatformAdmin(supabase, userId);

  if (isAdmin) {
    const needsProfile = await profileNeedsPlatformOnboarding(supabase, userId);
    return needsProfile ? PLATFORM_ONBOARDING_PATH : "/admin";
  }

  if (isSuperAdminDesignatedEmail(email)) {
    return PLATFORM_ONBOARDING_PATH;
  }

  if (email && (await hasPendingPlatformAdminInviteByEmail(email))) {
    return PLATFORM_ONBOARDING_PATH;
  }

  const workspaces = await getUserWorkspaces(supabase, userId);
  if (workspaces.length === 0) {
    return TENANT_ONBOARDING_PATH;
  }

  return "/workspaces";
}
