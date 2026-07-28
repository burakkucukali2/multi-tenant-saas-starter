import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";

import { test as base, type Browser, type Page } from "@playwright/test";

import { createAdminClient, type AdminClient } from "../support/admin-client";
import { PERSONA_STORAGE_KEYS } from "../support/personas";
import { storageStatePath } from "../support/storage";

loadEnv({ path: resolve(process.cwd(), ".env.local"), override: false });
loadEnv({ path: resolve(process.cwd(), ".env"), override: false });

function resolveBaseURL(): string {
  return process.env.REGRESSION_BASE_URL ?? "http://localhost:3000";
}

type PersonaFixtures = {
  ownerAPage: Page;
  ownerBPage: Page;
  memberAPage: Page;
  adminAPage: Page;
  adminViewerPage: Page;
  superAdminPage: Page;
  adminClient: AdminClient;
};

async function createPersonaPage(
  browser: Browser,
  storageKey: (typeof PERSONA_STORAGE_KEYS)[keyof typeof PERSONA_STORAGE_KEYS]
): Promise<Page> {
  const context = await browser.newContext({
    storageState: storageStatePath(storageKey),
    baseURL: resolveBaseURL(),
  });
  const page = await context.newPage();
  return page;
}

export const test = base.extend<PersonaFixtures>({
  ownerAPage: async ({ browser }, run) => {
    const page = await createPersonaPage(browser, PERSONA_STORAGE_KEYS.ownerA);
    await run(page);
    await page.context().close();
  },

  ownerBPage: async ({ browser }, run) => {
    const page = await createPersonaPage(browser, PERSONA_STORAGE_KEYS.ownerB);
    await run(page);
    await page.context().close();
  },

  memberAPage: async ({ browser }, run) => {
    const page = await createPersonaPage(browser, PERSONA_STORAGE_KEYS.memberA);
    await run(page);
    await page.context().close();
  },

  adminAPage: async ({ browser }, run) => {
    const page = await createPersonaPage(browser, PERSONA_STORAGE_KEYS.adminA);
    await run(page);
    await page.context().close();
  },

  adminViewerPage: async ({ browser }, run) => {
    const page = await createPersonaPage(browser, PERSONA_STORAGE_KEYS.adminViewer);
    await run(page);
    await page.context().close();
  },

  superAdminPage: async ({ browser }, run) => {
    const page = await createPersonaPage(browser, PERSONA_STORAGE_KEYS.superAdmin);
    await run(page);
    await page.context().close();
  },

  adminClient: async ({}, run) => {
    const client = createAdminClient();
    await run(client);
  },
});

export { expect } from "@playwright/test";
