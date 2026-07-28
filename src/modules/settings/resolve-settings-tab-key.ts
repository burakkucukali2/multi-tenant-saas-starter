import { SETTINGS_TAB_KEYS, type SettingsTabKey } from "@modules/settings/settings-tabs.config";

const DEDICATED_ROUTE_TAB_BY_SEGMENT: Record<string, SettingsTabKey> = {
  billing: "billing",
  "payment-methods": "paymentMethods",
  invoices: "invoices",
};

const VALID_TABS = new Set<string>(SETTINGS_TAB_KEYS);

export function resolveSettingsTabKey(pathname: string, tabParam: string | null): SettingsTabKey {
  const segments = pathname.split("/").filter(Boolean);
  const settingsIndex = segments.indexOf("settings");

  if (settingsIndex !== -1) {
    const dedicatedSegment = segments[settingsIndex + 1];
    const dedicatedTab = dedicatedSegment
      ? DEDICATED_ROUTE_TAB_BY_SEGMENT[dedicatedSegment]
      : undefined;

    if (dedicatedTab) {
      return dedicatedTab;
    }
  }

  if (tabParam && VALID_TABS.has(tabParam)) {
    return tabParam as SettingsTabKey;
  }

  return "general";
}
