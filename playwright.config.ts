import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";
import { defineConfig } from "@playwright/test";

loadEnv({ path: resolve(process.cwd(), ".env.local"), override: false });
loadEnv({ path: resolve(process.cwd(), ".env"), override: false });

const baseURL = process.env.REGRESSION_BASE_URL ?? "http://localhost:3000";
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.{smoke,security,api,journey,stripe,regression}.spec.ts",
  globalSetup: resolve(__dirname, "e2e/global-setup.ts"),
  globalTeardown: resolve(__dirname, "e2e/global-teardown.ts"),
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 60_000,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL,
    channel: "chrome",
    locale: process.env.E2E_LOCALE ?? "en",
    trace: isCI ? "on-first-retry" : "off",
    screenshot: isCI ? "only-on-failure" : "off",
    video: isCI ? "retain-on-failure" : "off",
  },
  webServer: isCI
    ? {
        command: "npm run build && npm run start",
        url: baseURL,
        reuseExistingServer: false,
        timeout: 180_000,
        env: {
          ...process.env,
          SUPER_ADMIN_EMAIL:
            process.env.SUPER_ADMIN_EMAIL ?? "validation-super-admin@e2e.local",
        },
      }
    : undefined,
  projects: [
    {
      name: "smoke",
      testMatch: /smoke\.spec\.ts/,
      fullyParallel: true,
    },
    {
      name: "security",
      testMatch: /security\.spec\.ts/,
      fullyParallel: true,
    },
    {
      name: "api",
      testMatch: /api\.spec\.ts/,
      fullyParallel: true,
    },
    {
      name: "journeys",
      testMatch: /journey\.spec\.ts/,
      fullyParallel: false,
      workers: 1,
    },
    {
      name: "stripe",
      testMatch: /stripe\.spec\.ts/,
      fullyParallel: false,
      workers: 1,
    },
    {
      name: "regression-legacy",
      testMatch: /regression\.spec\.ts/,
      fullyParallel: false,
    },
  ],
});
