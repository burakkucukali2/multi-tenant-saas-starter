import { canRemovePlatformAdmin } from "@lib/rbac/platform/remove";

describe("canRemovePlatformAdmin", () => {
  it("forbids removing super_admin targets", () => {
    expect(canRemovePlatformAdmin("super_admin", "super_admin")).toBe(false);
  });

  it("allows super_admin to remove platform_admin and viewer", () => {
    expect(canRemovePlatformAdmin("super_admin", "platform_admin")).toBe(true);
    expect(canRemovePlatformAdmin("super_admin", "platform_viewer")).toBe(true);
  });

  it("forbids platform_admin from removing anyone", () => {
    expect(canRemovePlatformAdmin("platform_admin", "platform_viewer")).toBe(false);
    expect(canRemovePlatformAdmin("platform_admin", "platform_admin")).toBe(false);
  });

  it("forbids viewer from removing anyone", () => {
    expect(canRemovePlatformAdmin("platform_viewer", "platform_viewer")).toBe(false);
    expect(canRemovePlatformAdmin("platform_viewer", "platform_admin")).toBe(false);
  });
});
