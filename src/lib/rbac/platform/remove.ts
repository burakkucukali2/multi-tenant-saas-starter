import type { PlatformRole } from "@lib/rbac/platform/types";

export function canRemovePlatformAdmin(
  callerRole: PlatformRole,
  targetRole: PlatformRole
): boolean {
  if (targetRole === "super_admin") return false;
  if (callerRole !== "super_admin") return false;
  return true;
}
