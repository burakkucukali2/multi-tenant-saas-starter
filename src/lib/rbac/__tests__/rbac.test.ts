import { canEditMemberRole, hasAnyPermission, hasPermission, requirePermission } from "../index";
import { resolveWorkspaceCapabilities } from "../capabilities";
import type { Permission, Role } from "../types";

describe("hasPermission", () => {
  it("grants owner all permissions", () => {
    const permissions: Permission[] = [
      "member:invite",
      "member:remove",
      "member:updateRole",
      "workspace:delete",
      "workspace:update",
      "workspace:manageBilling",
    ];
    permissions.forEach(p => expect(hasPermission("owner", p)).toBe(true));
  });

  it("grants admin all except workspace:delete", () => {
    expect(hasPermission("admin", "member:invite")).toBe(true);
    expect(hasPermission("admin", "member:remove")).toBe(true);
    expect(hasPermission("admin", "member:updateRole")).toBe(true);
    expect(hasPermission("admin", "workspace:update")).toBe(true);
    expect(hasPermission("admin", "workspace:manageBilling")).toBe(false);
    expect(hasPermission("admin", "workspace:delete")).toBe(false);
  });

  it("grants member no permissions", () => {
    const permissions: Permission[] = [
      "member:invite",
      "member:remove",
      "member:updateRole",
      "workspace:delete",
      "workspace:update",
      "workspace:manageBilling",
    ];
    permissions.forEach(p => expect(hasPermission("member", p)).toBe(false));
  });
});

describe("hasAnyPermission", () => {
  it("returns true when role has at least one of the permissions", () => {
    expect(hasAnyPermission("admin", ["workspace:delete", "workspace:update"])).toBe(true);
  });

  it("returns false when role has none of the permissions", () => {
    expect(hasAnyPermission("member", ["workspace:delete", "workspace:update"])).toBe(false);
  });

  it("returns false for empty permission list", () => {
    expect(hasAnyPermission("owner", [])).toBe(false);
  });

  it("returns true when role has the only permission in the list", () => {
    expect(hasAnyPermission("owner", ["workspace:delete"])).toBe(true);
  });
});

describe("canEditMemberRole", () => {
  it("returns false when target is owner regardless of caller", () => {
    expect(canEditMemberRole("owner", "admin", true)).toBe(false);
    expect(canEditMemberRole("owner", "member", true)).toBe(false);
  });

  it("returns false when caller is member (no updateRole permission)", () => {
    expect(canEditMemberRole("member", "member", false)).toBe(false);
  });

  it("owner can edit admin role", () => {
    expect(canEditMemberRole("owner", "admin", false)).toBe(true);
  });

  it("owner can edit member role", () => {
    expect(canEditMemberRole("owner", "member", false)).toBe(true);
  });

  it("admin can edit member role", () => {
    expect(canEditMemberRole("admin", "member", false)).toBe(true);
  });

  it("admin cannot edit another admin role (same hierarchy level)", () => {
    expect(canEditMemberRole("admin", "admin", false)).toBe(false);
  });

  it("admin cannot edit owner role", () => {
    expect(canEditMemberRole("admin", "owner", false)).toBe(false);
  });

  it("member cannot edit any role", () => {
    const targets: Role[] = ["owner", "admin", "member"];
    targets.forEach(t => expect(canEditMemberRole("member", t, false)).toBe(false));
  });
});

describe("resolveWorkspaceCapabilities", () => {
  it("maps manageBilling to workspace:manageBilling", () => {
    expect(resolveWorkspaceCapabilities("owner").manageBilling).toBe(true);
    expect(resolveWorkspaceCapabilities("admin").manageBilling).toBe(false);
  });
});

describe("requirePermission", () => {
  it("does not throw when role has permission", () => {
    expect(() => requirePermission("owner", "workspace:delete")).not.toThrow();
    expect(() => requirePermission("admin", "member:invite")).not.toThrow();
  });

  it("throws Forbidden when role lacks permission", () => {
    expect(() => requirePermission("member", "member:invite")).toThrow("Forbidden");
    expect(() => requirePermission("admin", "workspace:delete")).toThrow("Forbidden");
    expect(() => requirePermission("member", "workspace:delete")).toThrow("Forbidden");
  });
});
