import type { Page } from "@playwright/test";

import { VALIDATION_PASSWORD } from "./personas";
import { E2E_SELECTORS } from "./selectors";

type PostLoginPattern = string | RegExp;

async function submitLogin(page: Page, email: string): Promise<void> {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.locator(E2E_SELECTORS.authEmail).fill(email);
  await page.locator(E2E_SELECTORS.authPassword).fill(VALIDATION_PASSWORD);
  await page.locator(E2E_SELECTORS.authSubmit).click();
}

export async function loginAs(
  page: Page,
  email: string,
  postLoginUrl: PostLoginPattern = "**/workspaces**"
): Promise<void> {
  await submitLogin(page, email);
  await page.waitForURL(postLoginUrl, { timeout: 20_000 });
}

export async function loginAsAdmin(page: Page, email: string): Promise<void> {
  await submitLogin(page, email);
  await page.waitForURL("**/admin**", { timeout: 20_000 });
}
