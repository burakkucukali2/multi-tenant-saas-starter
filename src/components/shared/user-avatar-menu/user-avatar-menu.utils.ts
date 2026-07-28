import type { AppUser } from "@modules/auth/types/app-user";

export function getUserDisplayName(user: AppUser): string {
  return user.full_name?.trim() || user.email?.trim() || "—";
}

export function getUserEmail(user: AppUser): string | null {
  return user.email?.trim() || null;
}

export function getUserAvatarFallback(user: AppUser): string {
  const displayName = user.full_name?.trim() || user.email?.trim() || "";
  return displayName.charAt(0).toUpperCase() || "?";
}
