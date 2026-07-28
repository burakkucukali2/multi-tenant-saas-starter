import { PLATFORM_ROLE_PERMISSIONS } from "@lib/rbac/platform/permissions";
import type { PlatformPermission, PlatformRole } from "@lib/rbac/platform/types";
import { AppError } from "@lib/server/errors";

export function assertPlatformPermission(role: PlatformRole, permission: PlatformPermission): void {
  if (!PLATFORM_ROLE_PERMISSIONS[role].includes(permission)) {
    throw new AppError("Forbidden", 403);
  }
}
