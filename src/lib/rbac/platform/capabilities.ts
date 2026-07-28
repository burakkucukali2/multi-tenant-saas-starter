import { PLATFORM_ROLE_PERMISSIONS } from "@lib/rbac/platform/permissions";
import type { PlatformPermission, PlatformRole } from "@lib/rbac/platform/types";

export const PLATFORM_CAPABILITY_PERMISSIONS = {
  inviteAdmins: "platformAdmin:invite",
  removeAdmins: "platformAdmin:remove",
  updateAdminRoles: "platformAdmin:updateRole",
  disableAdmins: "platformAdmin:disable",
  enableAdmins: "platformAdmin:enable",
  deleteArchived: "archived:delete",
  readUsers: "user:read",
  updateUsers: "user:update",
  banUsers: "user:ban",
  deleteUsers: "user:delete",
  readWorkspaces: "workspace:read",
  banWorkspaces: "workspace:ban",
  manageWorkspaceMembers: "workspace:manageMembers",
  deleteWorkspaces: "workspace:delete",
  transferOwnership: "workspace:transferOwnership",
  readBilling: "billing:read",
  updateBilling: "billing:update",
  readPlans: "plan:read",
  updatePlans: "plan:update",
  deletePlans: "plan:delete",
  readEnterprise: "enterprise:read",
  manageEnterprise: "enterprise:manage",
  readReferrals: "referral:read",
  manageReferrals: "referral:manage",
  managePromo: "promo:manage",
  readAudit: "audit:read",
  manageSettings: "settings:manage",
  readUsage: "usage:read",
  manageUsage: "usage:manage",
} as const satisfies Record<string, PlatformPermission>;

export type PlatformCapability = keyof typeof PLATFORM_CAPABILITY_PERMISSIONS;

export type PlatformCapabilities = Record<PlatformCapability, boolean>;

export function resolvePlatformCapabilities(role: PlatformRole): PlatformCapabilities {
  return (Object.keys(PLATFORM_CAPABILITY_PERMISSIONS) as PlatformCapability[]).reduce(
    (capabilities, capability) => {
      capabilities[capability] = PLATFORM_ROLE_PERMISSIONS[role].includes(
        PLATFORM_CAPABILITY_PERMISSIONS[capability]
      );
      return capabilities;
    },
    {} as PlatformCapabilities
  );
}
