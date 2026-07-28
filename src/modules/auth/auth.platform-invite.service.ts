import { normalizeAuthEmail } from "@lib/auth/normalize-email";
import type { AppLocale } from "@lib/i18n/locale";
import { getLocalizedPath } from "@lib/i18n/locale";
import {
  PLATFORM_ONBOARDING_PATH,
  type PostAuthDestinationPath,
} from "@modules/auth/auth.constants";
import { establishAuthenticatedSession } from "@lib/super-admin/session-hooks";
import { profileNeedsPlatformOnboarding } from "@modules/auth/auth.service";
import { isPlatformAdmin } from "@modules/admin/admin.repository";
import { hasPendingPlatformAdminInviteByEmail } from "@modules/platform-admins/platform-admins.service";
import type { IDatabaseClient } from "@services/interfaces/database";

export type PlatformInviteAuthDestination =
  | { kind: "redirect"; path: PostAuthDestinationPath }
  | { kind: "signup" }
  | { kind: "wrong_account"; userEmail: string };

export async function hasPendingPlatformInviteForEmail(
  supabase: IDatabaseClient,
  email: string | undefined
): Promise<boolean> {
  const normalized = normalizeAuthEmail(email);
  if (!normalized) return false;
  return hasPendingPlatformAdminInviteByEmail(normalized);
}

export async function resolvePlatformInvitePostAuthRedirect(
  supabase: IDatabaseClient,
  user: { id: string; email?: string | null },
  locale: AppLocale
): Promise<string | null> {
  const email = user.email ?? undefined;
  if (!(await hasPendingPlatformInviteForEmail(supabase, email))) {
    return null;
  }
  return getLocalizedPath(PLATFORM_ONBOARDING_PATH, locale);
}

export async function resolveAuthenticatedPlatformInviteDestination(
  supabase: IDatabaseClient,
  user: {
    id: string;
    email?: string | null;
  },
  inviteEmail: string,
  locale: AppLocale
): Promise<PlatformInviteAuthDestination> {
  void locale;
  const userEmail = user.email?.toLowerCase() ?? "";
  if (userEmail !== inviteEmail.toLowerCase()) {
    return { kind: "wrong_account", userEmail: user.email ?? "" };
  }

  await establishAuthenticatedSession(supabase, user.id, user.email ?? undefined);

  if (await isPlatformAdmin(supabase, user.id)) {
    const needsProfile = await profileNeedsPlatformOnboarding(supabase, user.id);
    return {
      kind: "redirect",
      path: needsProfile ? PLATFORM_ONBOARDING_PATH : "/admin",
    };
  }

  const pending = await hasPendingPlatformInviteForEmail(supabase, user.email ?? undefined);
  if (pending) {
    return { kind: "redirect", path: PLATFORM_ONBOARDING_PATH };
  }

  return { kind: "signup" };
}
