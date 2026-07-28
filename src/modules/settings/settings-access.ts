import { hasPermission } from "@lib/rbac";
import type { Role } from "@lib/rbac/types";

import { SETTINGS_TAB_KEYS } from "./settings-tabs.config";
import type { SettingsTabKey } from "./settings-tabs.config";

const VALID_TABS = new Set<string>(SETTINGS_TAB_KEYS);

export function canManageWorkspaceBilling(role: Role): boolean {
  return hasPermission(role, "workspace:manageBilling");
}

export function canAccessSettingsTab(_role: Role, tab: SettingsTabKey): boolean {
  return VALID_TABS.has(tab);
}
