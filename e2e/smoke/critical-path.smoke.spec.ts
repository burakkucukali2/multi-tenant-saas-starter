import { expect, test } from "../fixtures";
import { VALIDATION_WORKSPACE_SLUGS } from "../support/personas";
import { workspaceMembersPath } from "../support/routes";

test.describe("critical path @smoke", () => {
  test("authenticated owner — reaches workspaces", { tag: ["@smoke", "@auth"] }, async ({
    ownerAPage,
  }) => {
    await ownerAPage.goto("/workspaces");
    await ownerAPage.waitForURL("**/workspaces**", { timeout: 15_000 });
    expect(ownerAPage.url()).toContain("/workspaces");
  });

  test("workspace members — loads for owner", { tag: ["@smoke", "@workspace"] }, async ({
    ownerAPage,
  }) => {
    await ownerAPage.goto(workspaceMembersPath(VALIDATION_WORKSPACE_SLUGS.wsA));
    await ownerAPage.waitForLoadState("domcontentloaded");
    await expect(ownerAPage.locator("main").last()).toBeVisible();
  });
});
