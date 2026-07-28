import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

import type { PersonaStorageKey } from "./personas";

export const E2E_STORAGE_DIR = resolve(process.cwd(), "e2e/storage");

export function storageStatePath(key: PersonaStorageKey): string {
  return resolve(E2E_STORAGE_DIR, `${key}.json`);
}

export function ensureStorageDir(): void {
  if (!existsSync(E2E_STORAGE_DIR)) {
    mkdirSync(E2E_STORAGE_DIR, { recursive: true });
  }
}
