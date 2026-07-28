import type { SettingsTabKey } from "@modules/settings/settings-tabs.config";

const STORAGE_PREFIX = "settings:pending-tab:";

function storageKey(slug: string): string {
  return `${STORAGE_PREFIX}${slug}`;
}

export function readSettingsPendingTab(slug: string): SettingsTabKey | null {
  if (typeof window === "undefined") {
    return null;
  }

  const value = window.sessionStorage.getItem(storageKey(slug));
  return value ? (value as SettingsTabKey) : null;
}

export function writeSettingsPendingTab(slug: string, tab: SettingsTabKey): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(storageKey(slug), tab);
}

export function clearSettingsPendingTab(slug: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(storageKey(slug));
}
