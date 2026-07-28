import { expect, test } from "../fixtures";
import { loginAs } from "../support/auth";
import { VALIDATION_PERSONAS, VALIDATION_WORKSPACE_SLUGS } from "../support/personas";
import { E2E_SELECTORS } from "../support/selectors";
import { workspaceMembersPath } from "../support/routes";

test.describe("auth login logout @journey @auth", () => {
  test("login — reaches workspaces and logout returns home", { tag: ["@journey", "@auth"] }, async ({
    page,
  }) => {
    await loginAs(page, VALIDATION_PERSONAS.ownerA.email);
    await expect(page).toHaveURL(/\/workspaces/);

    await page.goto(workspaceMembersPath(VALIDATION_WORKSPACE_SLUGS.wsA));
    await page.waitForLoadState("domcontentloaded");
    const signOut = page.locator(E2E_SELECTORS.signOut);
    await expect(signOut).toBeVisible({ timeout: 15_000 });
    await signOut.click();
    await page.waitForURL("**/", { timeout: 15_000 });
    expect(page.url()).toMatch(/\/($|\?)/);
  });
});
