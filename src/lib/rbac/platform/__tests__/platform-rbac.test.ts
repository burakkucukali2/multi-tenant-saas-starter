import {
  hasPlatformPermission,
  resolvePlatformCapabilities,
} from "@lib/rbac/platform";
import { assertPlatformPermission } from "@lib/rbac/platform/authorization";

describe("platform RBAC", () => {
  it("super_admin has full platform admin management", () => {
    expect(hasPlatformPermission("super_admin", "platformAdmin:invite")).toBe(true);
    expect(hasPlatformPermission("super_admin", "settings:manage")).toBe(true);
    expect(hasPlatformPermission("super_admin", "workspace:delete")).toBe(true);
  });

  it("platform_viewer cannot invite admins or mutate users", () => {
    expect(hasPlatformPermission("platform_viewer", "platformAdmin:invite")).toBe(false);
    expect(hasPlatformPermission("platform_viewer", "user:ban")).toBe(false);
    expect(hasPlatformPermission("platform_viewer", "user:read")).toBe(true);
  });

  it("platform_admin can manage users and workspaces but not plans or billing", () => {
    expect(hasPlatformPermission("platform_admin", "user:ban")).toBe(true);
    expect(hasPlatformPermission("platform_admin", "workspace:ban")).toBe(true);
    expect(hasPlatformPermission("platform_admin", "promo:manage")).toBe(true);
    expect(hasPlatformPermission("platform_admin", "enterprise:manage")).toBe(true);
    expect(hasPlatformPermission("platform_admin", "plan:update")).toBe(false);
    expect(hasPlatformPermission("platform_admin", "billing:update")).toBe(false);
    expect(hasPlatformPermission("platform_admin", "settings:manage")).toBe(false);
    expect(hasPlatformPermission("platform_admin", "platformAdmin:invite")).toBe(false);
    expect(hasPlatformPermission("platform_admin", "workspace:delete")).toBe(false);
  });

  it("assertPlatformPermission throws for viewer mutations", () => {
    expect(() => assertPlatformPermission("platform_viewer", "user:ban")).toThrow("Forbidden");
  });

  it("resolvePlatformCapabilities maps inviteAdmins for super_admin only", () => {
    const caps = resolvePlatformCapabilities("super_admin");
    expect(caps.inviteAdmins).toBe(true);
    expect(caps.banUsers).toBe(true);
    expect(resolvePlatformCapabilities("platform_admin").inviteAdmins).toBe(false);
    expect(resolvePlatformCapabilities("platform_admin").banUsers).toBe(true);
    expect(resolvePlatformCapabilities("platform_viewer").inviteAdmins).toBe(false);
    expect(resolvePlatformCapabilities("platform_viewer").banUsers).toBe(false);
  });

  it("resolvePlatformCapabilities maps deleteArchived for super_admin only", () => {
    expect(resolvePlatformCapabilities("super_admin").deleteArchived).toBe(true);
    expect(resolvePlatformCapabilities("platform_admin").deleteArchived).toBe(false);
    expect(resolvePlatformCapabilities("platform_viewer").deleteArchived).toBe(false);
  });
});
