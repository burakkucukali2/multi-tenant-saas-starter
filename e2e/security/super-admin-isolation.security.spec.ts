import { expect, test } from "../fixtures";

test.describe("super admin workspace isolation @security", () => {
  test("super admin has no workspace memberships after seed", async ({ adminClient }) => {
    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id")
      .eq("email", "validation-super-admin@e2e.local")
      .maybeSingle();

    expect(profileError).toBeNull();
    expect(profile?.id).toBeTruthy();

    const { data: memberships, error: membershipError } = await adminClient
      .from("memberships")
      .select("id")
      .eq("user_id", profile!.id);

    expect(membershipError).toBeNull();
    expect(memberships?.length ?? 0).toBe(0);
  });

  test("super admin cannot access tenant workspace routes", async ({ superAdminPage }) => {
    await superAdminPage.goto("/workspaces");
    await superAdminPage.waitForLoadState("domcontentloaded");
    await expect(superAdminPage).toHaveURL(/\/admin/);
  });
});
