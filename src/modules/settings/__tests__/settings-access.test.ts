import { canAccessSettingsTab, canManageWorkspaceBilling } from "@modules/settings/settings-access";

describe("settings access", () => {
  it("allows owners to manage workspace billing", () => {
    expect(canManageWorkspaceBilling("owner")).toBe(true);
    expect(canManageWorkspaceBilling("admin")).toBe(false);
    expect(canManageWorkspaceBilling("member")).toBe(false);
  });

  it("keeps settings tabs visible for every workspace role", () => {
    expect(canAccessSettingsTab("owner", "billing")).toBe(true);
    expect(canAccessSettingsTab("admin", "billing")).toBe(true);
    expect(canAccessSettingsTab("member", "billing")).toBe(true);
    expect(canAccessSettingsTab("member", "paymentMethods")).toBe(true);
    expect(canAccessSettingsTab("admin", "invoices")).toBe(true);
    expect(canAccessSettingsTab("member", "usage")).toBe(true);
  });

  it("rejects unknown settings tabs", () => {
    expect(canAccessSettingsTab("owner", "unknown" as never)).toBe(false);
  });
});
