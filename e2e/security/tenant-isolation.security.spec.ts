import { expect, test } from "../fixtures";
import { assertNoTenantLeak, assertUrlExcludesSlug } from "../support/assertions";
import { VALIDATION_PERSONAS } from "../support/personas";
import { workspaceBillingPath, workspaceMembersPath } from "../support/routes";

test.describe("tenant isolation @security", () => {
  test("foreign billing URL — redirects without data leak", { tag: ["@security"] }, async ({
    ownerAPage,
  }) => {
    await ownerAPage.goto(workspaceBillingPath(VALIDATION_PERSONAS.ownerA.foreignWorkspaceSlug));
    await ownerAPage.waitForURL("**/workspaces**", { timeout: 20_000 });

    await assertUrlExcludesSlug(ownerAPage, VALIDATION_PERSONAS.ownerA.foreignWorkspaceSlug);
    await assertNoTenantLeak(ownerAPage, VALIDATION_PERSONAS.ownerB.workspace.name);
  });

  test("foreign members URL — redirects without data leak", { tag: ["@security"] }, async ({
    ownerAPage,
  }) => {
    await ownerAPage.goto(workspaceMembersPath(VALIDATION_PERSONAS.ownerA.foreignWorkspaceSlug));
    await ownerAPage.waitForURL("**/workspaces**", { timeout: 20_000 });

    await assertUrlExcludesSlug(ownerAPage, VALIDATION_PERSONAS.ownerA.foreignWorkspaceSlug);
    const body = await ownerAPage.locator("body").innerText();
    expect(body).not.toContain("500");
    expect(body).not.toMatch(/validation-owner-b@e2e\.local/i);
  });
});
