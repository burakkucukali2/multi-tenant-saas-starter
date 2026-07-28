import { expect, type Page } from "@playwright/test";

export async function assertNoTenantLeak(page: Page, foreignName: string): Promise<void> {
  const body = await page.locator("body").innerText();
  if (body.includes("500")) {
    throw new Error("Unexpected 500 error page");
  }
  if (body.includes(foreignName)) {
    throw new Error(`Foreign workspace data leaked: ${foreignName}`);
  }
}

export async function assertUrlExcludesSlug(page: Page, slug: string): Promise<void> {
  expect(page.url()).not.toContain(slug);
}
