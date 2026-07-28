import type { Role } from "@lib/rbac/types";

export type WorkspaceRole = Role;

export function hasWorkspaceAccess(role: WorkspaceRole, allowed: WorkspaceRole[]): boolean {
  return allowed.includes(role);
}
