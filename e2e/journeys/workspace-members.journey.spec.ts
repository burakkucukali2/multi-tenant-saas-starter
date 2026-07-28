import { expect, test } from "../fixtures";
import { loginAs } from "../support/auth";
import { VALIDATION_PERSONAS, VALIDATION_WORKSPACE_SLUGS } from "../support/personas";
import { workspaceMembersPath } from "../support/routes";

test.describe("workspace members @journey @workspace", () => {
  test("owner — sees team member on members page", { tag: ["@journey", "@workspace"] }, async ({
    ownerAPage,
  }) => {
    const membersPath = workspaceMembersPath(VALIDATION_WORKSPACE_SLUGS.wsA);
    const membersUrl = `**/workspaces/${VALIDATION_WORKSPACE_SLUGS.wsA}/members**`;

    await ownerAPage.goto(membersPath);
    await ownerAPage.waitForLoadState("domcontentloaded");

    if (ownerAPage.url().includes("/login")) {
      await loginAs(ownerAPage, VALIDATION_PERSONAS.ownerA.email);
      await ownerAPage.goto(membersPath);
    }

    await ownerAPage.waitForURL(membersUrl, { timeout: 15_000 });
    await expect(ownerAPage.getByText(VALIDATION_PERSONAS.memberA.fullName)).toBeVisible({
      timeout: 15_000,
    });
    await expect(ownerAPage.getByText(VALIDATION_PERSONAS.memberA.email)).toBeVisible();
  });
});
