import { expect, test } from "../fixtures";

test.describe("auth redirects @security", () => {
  test("protected route — preserves next parameter", { tag: ["@security"] }, async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/workspaces");

    await page.waitForURL("**/login**", { timeout: 15_000 });
    const url = new URL(page.url());

    expect(url.pathname).toContain("/login");
    expect(url.searchParams.get("next")).toBe("/workspaces");
  });

  test("auth callback — blocks open redirect", { tag: ["@security"] }, async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/api/auth/callback?code=fake&next=//evil.com");

    await page.waitForURL("**/login**", { timeout: 15_000 });
    const url = new URL(page.url());

    expect(url.hostname).not.toBe("evil.com");
    expect(url.pathname).toContain("/login");
    expect(url.searchParams.get("error")).toBeTruthy();
  });
});
