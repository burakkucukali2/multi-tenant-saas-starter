"use client";

import { useSettingsAccess } from "@modules/settings/settings-access-context";

import { SettingsDangerTab } from "./settings-danger-tab";

export function SettingsDangerContent() {
  const { workspace, capabilities } = useSettingsAccess();
  return <SettingsDangerTab workspace={workspace} capabilities={capabilities} />;
}
