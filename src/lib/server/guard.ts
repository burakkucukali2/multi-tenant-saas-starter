import { isInvalidRefreshTokenError } from "@lib/auth/invalid-session";
import { hasPermission } from "@lib/rbac";
import type { Permission, Role } from "@lib/rbac/types";
import { AppError } from "@lib/server/errors";
import type { IAuthService } from "@services/interfaces/auth";
import type { IDatabaseClient } from "@services/interfaces/database";
import type { ProfileAccountStatusRow } from "@modules/auth/types/profile";
import type { AuthUser } from "@services/interfaces/types";

export async function requireUser(auth: IAuthService): Promise<AuthUser> {
  try {
    const { data, error } = await auth.getUser();

    if (error && isInvalidRefreshTokenError(error)) {
      await auth.signOut();
      throw new AppError("Unauthorized", 401);
    }

    if (!data?.user) {
      throw new AppError("Unauthorized", 401);
    }

    return data.user;
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (isInvalidRefreshTokenError(error)) {
      await auth.signOut();
      throw new AppError("Unauthorized", 401);
    }
    throw error;
  }
}

export async function requireActiveProfile(db: IDatabaseClient, userId: string) {
  const { data, error } = await db
    .from("profiles")
    .select("is_banned, deleted_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  if (!data) return;

  const profile = data as ProfileAccountStatusRow;

  if (profile.deleted_at !== null) {
    throw new AppError("Account deleted", 403, "ACCOUNT_DELETED");
  }

  if (profile.is_banned) {
    throw new AppError("Account banned", 403, "ACCOUNT_BANNED");
  }
}

export function requirePermission(role: Role, permission: Permission) {
  if (!hasPermission(role, permission)) {
    throw new AppError("Forbidden", 403);
  }
}
