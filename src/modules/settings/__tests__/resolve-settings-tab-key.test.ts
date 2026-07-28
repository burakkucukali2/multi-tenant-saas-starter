import { resolveSettingsTabKey } from "@modules/settings/resolve-settings-tab-key";

describe("resolveSettingsTabKey", () => {
  it("resolves dedicated billing route", () => {
    expect(resolveSettingsTabKey("/en/workspaces/acme/settings/billing", null)).toBe("billing");
  });

  it("resolves dedicated payment methods route", () => {
    expect(resolveSettingsTabKey("/workspaces/acme/settings/payment-methods", null)).toBe(
      "paymentMethods"
    );
  });

  it("resolves dedicated invoices route", () => {
    expect(resolveSettingsTabKey("/workspaces/acme/settings/invoices", null)).toBe("invoices");
  });

  it("resolves query tab on settings root route", () => {
    expect(resolveSettingsTabKey("/workspaces/acme/settings", "members")).toBe("members");
  });

  it("falls back to general for unknown query tab", () => {
    expect(resolveSettingsTabKey("/workspaces/acme/settings", "unknown")).toBe("general");
  });

  it("prefers dedicated route over query tab", () => {
    expect(resolveSettingsTabKey("/workspaces/acme/settings/billing", "members")).toBe("billing");
  });
});
