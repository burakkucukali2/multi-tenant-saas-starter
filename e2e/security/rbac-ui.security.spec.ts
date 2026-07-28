import { expect, test } from "../fixtures";
import { VALIDATION_WORKSPACE_SLUGS } from "../support/personas";
import { E2E_SELECTORS } from "../support/selectors";
import { workspaceMembersPath, workspaceSubscriptionPath } from "../support/routes";

test.describe("RBAC UI @security @workspace", () => {
  test("member — cannot invite and sees owner-only billing message", { tag: ["@security", "@workspace"] }, async ({
    memberAPage,
  }) => {
    await memberAPage.goto(workspaceMembersPath(VALIDATION_WORKSPACE_SLUGS.wsA));
    await memberAPage.waitForLoadState("domcontentloaded");
    await expect(memberAPage.locator(E2E_SELECTORS.inviteMember)).toHaveCount(0);

    await memberAPage.goto(workspaceSubscriptionPath(VALIDATION_WORKSPACE_SLUGS.wsA));
    await memberAPage.waitForLoadState("domcontentloaded");
    await expect(memberAPage.locator(E2E_SELECTORS.ownerBillingNotice)).toBeVisible();
  });
});
