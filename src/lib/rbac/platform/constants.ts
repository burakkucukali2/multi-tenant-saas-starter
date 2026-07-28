import type { PlatformRole } from "@lib/rbac/platform/types";

export const PLATFORM_ROLE_HIERARCHY: Record<PlatformRole, number> = {
  super_admin: 3,
  platform_admin: 2,
  platform_viewer: 1,
};

export const INVITABLE_PLATFORM_ROLES: PlatformRole[] = ["platform_admin", "platform_viewer"];

export const EDITABLE_PLATFORM_ROLES: PlatformRole[] = ["platform_admin", "platform_viewer"];
