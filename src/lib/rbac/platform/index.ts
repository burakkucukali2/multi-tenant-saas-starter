import { PLATFORM_ROLE_PERMISSIONS } from "@lib/rbac/platform/permissions";
import type { PlatformPermission, PlatformRole } from "@lib/rbac/platform/types";

export function hasPlatformPermission(role: PlatformRole, permission: PlatformPermission): boolean {
  return PLATFORM_ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyPlatformPermission(
  role: PlatformRole,
  permissions: PlatformPermission[]
): boolean {
  return permissions.some(p => hasPlatformPermission(role, p));
}

export { canRemovePlatformAdmin } from "@lib/rbac/platform/remove";
export { resolvePlatformCapabilities } from "@lib/rbac/platform/capabilities";
export type { PlatformCapabilities, PlatformCapability } from "@lib/rbac/platform/capabilities";
export { assertPlatformPermission } from "@lib/rbac/platform/authorization";
export type { PlatformPermission, PlatformRole } from "@lib/rbac/platform/types";
export {
  EDITABLE_PLATFORM_ROLES,
  INVITABLE_PLATFORM_ROLES,
  PLATFORM_ROLE_HIERARCHY,
} from "@lib/rbac/platform/constants";
