import type { AppLocale } from "@lib/i18n/locale";
import { getLocalizedPath } from "@lib/i18n/locale";
import { PLATFORM_ONBOARDING_PATH } from "@modules/auth/auth.constants";

export function buildPlatformInviteAcceptPath(token: string): string {
  return `/invite/accept?token=${encodeURIComponent(token)}&type=platform`;
}

export function buildPlatformInviteOnboardingPath(locale: AppLocale): string {
  return getLocalizedPath(PLATFORM_ONBOARDING_PATH, locale);
}

export function isPlatformOnboardingPath(path: string): boolean {
  return (
    path.includes("/platform-onboarding") ||
    path.includes("/platform-kurulum") ||
    path.includes("/platform-nachalo") ||
    path.includes("/platform-einrichtung")
  );
}

export function parsePlatformInviteTokenFromPath(path: string): string | null {
  try {
    const url = new URL(path, "http://localhost");
    if (url.searchParams.get("type") !== "platform") return null;
    return url.searchParams.get("token");
  } catch {
    return null;
  }
}

export function isPlatformInviteAuthCallback(next: string | null): boolean {
  if (!next) return false;
  if (isPlatformOnboardingPath(next)) return true;
  return next.includes("type=platform") && next.includes("token=");
}
