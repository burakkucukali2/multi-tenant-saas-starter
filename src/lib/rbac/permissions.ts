import type { Permission, Role } from "@lib/rbac/types";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: [
    "member:invite",
    "member:remove",
    "member:updateRole",
    "archived:delete",
    "workspace:delete",
    "workspace:update",
    "workspace:manageBilling",
  ],
  admin: ["member:invite", "member:remove", "member:updateRole", "workspace:update"],
  member: [],
};
