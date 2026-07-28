import {
  getSuperAdminEmail,
  isSuperAdminBootstrapEnabled,
  isSuperAdminDesignatedEmail,
} from "@lib/super-admin/config";

describe("super-admin config", () => {
  const original = process.env.SUPER_ADMIN_EMAIL;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.SUPER_ADMIN_EMAIL;
    } else {
      process.env.SUPER_ADMIN_EMAIL = original;
    }
  });

  it("returns null when SUPER_ADMIN_EMAIL is unset", () => {
    delete process.env.SUPER_ADMIN_EMAIL;
    expect(getSuperAdminEmail()).toBeNull();
    expect(isSuperAdminBootstrapEnabled()).toBe(false);
  });

  it("normalizes SUPER_ADMIN_EMAIL", () => {
    process.env.SUPER_ADMIN_EMAIL = "  Admin@Example.COM ";
    expect(getSuperAdminEmail()).toBe("admin@example.com");
    expect(isSuperAdminDesignatedEmail("Admin@Example.com")).toBe(true);
    expect(isSuperAdminDesignatedEmail("other@example.com")).toBe(false);
  });
});
