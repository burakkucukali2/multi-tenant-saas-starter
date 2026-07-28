import { expect, test } from "../fixtures";
import { E2E_SELECTORS } from "../support/selectors";

test.describe("admin access @journey @admin", () => {
  test("platform admin — reaches admin console", { tag: ["@journey", "@admin"] }, async ({
    adminAPage,
  }) => {
    await adminAPage.goto("/admin");
    await adminAPage.waitForLoadState("domcontentloaded");
    await expect(adminAPage.locator(E2E_SELECTORS.adminShell)).toBeVisible();
  });

  test("regular member — cannot access admin console", { tag: ["@journey", "@admin", "@security"] }, async ({
    memberAPage,
  }) => {
    await memberAPage.goto("/admin");
    await memberAPage.waitForURL("**/", { timeout: 15_000 });
    await expect(memberAPage.locator(E2E_SELECTORS.adminShell)).toHaveCount(0);
  });
});
