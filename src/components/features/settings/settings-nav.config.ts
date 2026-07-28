import { AlertTriangleIcon, SettingsIcon, UserIcon } from "lucide-react";

export type SettingsNavKey = "general" | "profile" | "danger-zone";

export type SettingsNavItem = {
  key: SettingsNavKey;
  labelKey: string;
  icon: typeof SettingsIcon;
  segment: string;
  isDanger?: boolean;
};

export const SETTINGS_NAV_ITEMS: SettingsNavItem[] = [
  { key: "general", labelKey: "sidebar.general", icon: SettingsIcon, segment: "general" },
  { key: "profile", labelKey: "sidebar.profile", icon: UserIcon, segment: "profile" },
  {
    key: "danger-zone",
    labelKey: "sidebar.dangerZone",
    icon: AlertTriangleIcon,
    segment: "danger-zone",
    isDanger: true,
  },
];
