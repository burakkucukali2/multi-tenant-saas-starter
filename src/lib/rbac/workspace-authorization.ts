import { hasPermission } from "@lib/rbac/index";
import type { Permission, Role } from "@lib/rbac/types";
import { AppError } from "@lib/app-error";

export function assertWorkspacePermission(role: Role, permission: Permission): void {
  if (!hasPermission(role, permission)) {
    throw new AppError("Forbidden", 403);
  }
}
