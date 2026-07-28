import { ROLE_PERMISSIONS } from "@lib/rbac/permissions";
import type { Permission, Role } from "@lib/rbac/types";

export const WORKSPACE_CAPABILITY_PERMISSIONS = {
  inviteMembers: "member:invite",
  removeMembers: "member:remove",
  updateMemberRoles: "member:updateRole",
  deleteArchived: "archived:delete",
  updateWorkspace: "workspace:update",
  deleteWorkspace: "workspace:delete",
  manageBilling: "workspace:manageBilling",
} as const satisfies Record<string, Permission>;

export type WorkspaceCapability = keyof typeof WORKSPACE_CAPABILITY_PERMISSIONS;

export type WorkspaceCapabilities = Record<WorkspaceCapability, boolean>;

export function resolveWorkspaceCapabilities(role: Role): WorkspaceCapabilities {
  return (Object.keys(WORKSPACE_CAPABILITY_PERMISSIONS) as WorkspaceCapability[]).reduce(
    (capabilities, capability) => {
      capabilities[capability] = ROLE_PERMISSIONS[role].includes(
        WORKSPACE_CAPABILITY_PERMISSIONS[capability]
      );
      return capabilities;
    },
    {} as WorkspaceCapabilities
  );
}
