import { ROLE_HIERARCHY } from "@lib/rbac/constants";
import { ROLE_PERMISSIONS } from "@lib/rbac/permissions";
import type { Permission } from "@lib/rbac/types";
import type { Role } from "@lib/rbac/types";

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some(p => hasPermission(role, p));
}

export function canEditMemberRole(
  callerRole: Role,
  targetRole: Role,
  targetIsOwner: boolean
): boolean {
  if (targetIsOwner) return false;
  if (!hasPermission(callerRole, "member:updateRole")) return false;
  return ROLE_HIERARCHY[callerRole] > ROLE_HIERARCHY[targetRole];
}

export function requirePermission(role: Role, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new Error("Forbidden");
  }
}

export { resolveWorkspaceCapabilities } from "@lib/rbac/capabilities";
export type { WorkspaceCapabilities, WorkspaceCapability } from "@lib/rbac/capabilities";
export { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";
