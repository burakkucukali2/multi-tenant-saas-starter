import type { AppUser } from "@modules/auth/types/app-user";
import type { AuthUser } from "@services/interfaces/types";

export function mapSessionUser(user: AuthUser, isPlatformAdmin: boolean): AppUser {
  const fullName =
    typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : undefined;
  return {
    id: user.id,
    email: user.email ?? undefined,
    full_name: fullName,
    is_platform_admin: isPlatformAdmin,
  };
}
