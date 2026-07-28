import { expect, test } from "../fixtures";
import { VALIDATION_PERSONAS } from "../support/personas";
import { E2E_SELECTORS } from "../support/selectors";

test.describe("super admin bootstrap @security", () => {
  test("super admin reaches admin console not tenant onboarding", async ({ superAdminPage }) => {
    await superAdminPage.goto("/admin");
    await superAdminPage.waitForLoadState("domcontentloaded");
    await expect(superAdminPage).toHaveURL(/\/admin/);
    await expect(superAdminPage.locator(E2E_SELECTORS.adminShell)).toBeVisible();
  });

  test("super admin is redirected away from tenant onboarding", async ({ superAdminPage }) => {
    await superAdminPage.goto("/onboarding");
    await superAdminPage.waitForLoadState("domcontentloaded");
    await expect(superAdminPage).not.toHaveURL(/\/onboarding$/);
  });

  test("designated email constant matches super admin persona", async () => {
    expect(VALIDATION_PERSONAS.superAdmin.email).toBe("validation-super-admin@e2e.local");
  });
});
