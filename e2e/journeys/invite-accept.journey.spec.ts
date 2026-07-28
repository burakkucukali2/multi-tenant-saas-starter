import { expect, test } from "../fixtures";
import { createWorkspaceInviteForE2E, resolveUserIdByEmail, resolveWorkspaceIds } from "../support/admin-client";
import { loginAs } from "../support/auth";
import { VALIDATION_PERSONAS } from "../support/personas";
import { inviteAcceptPath } from "../support/routes";

test.describe("invite accept @journey @invites @isolated", () => {
  test("invite target — accepts workspace invitation", { tag: ["@journey", "@invites", "@isolated"] }, async ({
    page,
    adminClient,
  }) => {
    const { wsAId } = await resolveWorkspaceIds(adminClient);
    const ownerAId = await resolveUserIdByEmail(VALIDATION_PERSONAS.ownerA.email, adminClient);
    const { token } = await createWorkspaceInviteForE2E(
      wsAId,
      VALIDATION_PERSONAS.inviteTarget.email,
      ownerAId,
      adminClient
    );

    await loginAs(page, VALIDATION_PERSONAS.inviteTarget.email, /\/(workspaces|onboarding)/);
    await page.goto(inviteAcceptPath(token));
    await page.waitForLoadState("domcontentloaded");

    await expect(page.locator("main, body").last()).toContainText("Welcome aboard!", {
      timeout: 20_000,
    });
    await page.waitForURL("**/workspaces**", { timeout: 25_000 });
  });
});
