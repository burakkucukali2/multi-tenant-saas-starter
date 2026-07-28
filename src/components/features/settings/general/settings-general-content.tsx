"use client";

import { useSettingsAccess } from "@modules/settings/settings-access-context";

import { SettingsGeneralTab } from "./settings-general-tab";

export function SettingsGeneralContent() {
  const { workspace } = useSettingsAccess();
  return <SettingsGeneralTab workspace={workspace} />;
}
