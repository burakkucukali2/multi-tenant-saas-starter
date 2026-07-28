import { execSync } from "node:child_process";

import { chromium, type FullConfig } from "@playwright/test";

import { loginAs, loginAsAdmin } from "./support/auth";
import { PERSONA_STORAGE_KEYS, VALIDATION_PERSONAS } from "./support/personas";
import { ensureStorageDir, storageStatePath } from "./support/storage";

const PERSONA_EMAILS: Array<{
  key: (typeof PERSONA_STORAGE_KEYS)[keyof typeof PERSONA_STORAGE_KEYS];
  email: string;
  login: (page: import("@playwright/test").Page, email: string) => Promise<void>;
}> = [
  { key: PERSONA_STORAGE_KEYS.ownerA, email: VALIDATION_PERSONAS.ownerA.email, login: loginAs },
  { key: PERSONA_STORAGE_KEYS.ownerB, email: VALIDATION_PERSONAS.ownerB.email, login: loginAs },
  { key: PERSONA_STORAGE_KEYS.memberA, email: VALIDATION_PERSONAS.memberA.email, login: loginAs },
  { key: PERSONA_STORAGE_KEYS.adminA, email: VALIDATION_PERSONAS.adminA.email, login: loginAsAdmin },
  {
    key: PERSONA_STORAGE_KEYS.adminViewer,
    email: VALIDATION_PERSONAS.adminViewer.email,
    login: loginAsAdmin,
  },
  {
    key: PERSONA_STORAGE_KEYS.superAdmin,
    email: VALIDATION_PERSONAS.superAdmin.email,
    login: loginAsAdmin,
  },
];

async function globalSetup(config: FullConfig): Promise<void> {
  try {
    execSync("npm run db:apply-migrations", {
      stdio: "inherit",
      cwd: process.cwd(),
      env: process.env,
    });
  } catch {
    console.warn("db:apply-migrations skipped or failed — seed may use legacy super admin fallback.");
  }

  execSync("npm run seed:validation-personas", {
    stdio: "inherit",
    cwd: process.cwd(),
    env: process.env,
  });

  ensureStorageDir();

  const baseURL = config.projects[0]?.use?.baseURL ?? "http://localhost:3000";
  const browser = await chromium.launch({ channel: "chrome" });

  for (const persona of PERSONA_EMAILS) {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();

    await persona.login(page, persona.email);
    await context.storageState({ path: storageStatePath(persona.key) });
    await context.close();
  }

  await browser.close();
}

export default globalSetup;
