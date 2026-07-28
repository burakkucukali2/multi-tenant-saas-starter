import type { ComponentType } from "react";

import type { SettingsData } from "@modules/settings/types";
import {
  ActivityIcon,
  AlertTriangleIcon,
  CreditCardIcon,
  FileTextIcon,
  SettingsIcon,
  UsersIcon,
  UserIcon,
  WalletIcon,
} from "lucide-react";

export type SettingsTabKey =
  | "general"
  | "members"
  | "billing"
  | "paymentMethods"
  | "invoices"
  | "usage"
  | "danger"
  | "profile";

export type SettingsTabGroup = "workspace" | "account";

export type SettingsTabConfig = {
  key: SettingsTabKey;
  label: string;
  icon: ComponentType<{ className?: string }>;
  component: ComponentType<SettingsData>;
  group: SettingsTabGroup;
};

export const SETTINGS_TAB_KEYS: SettingsTabKey[] = [
  "general",
  "members",
  "billing",
  "paymentMethods",
  "invoices",
  "usage",
  "danger",
  "profile",
];

export const SETTINGS_TAB_META: Omit<SettingsTabConfig, "component">[] = [
  { key: "general", label: "General", icon: SettingsIcon, group: "workspace" },
  { key: "members", label: "Members", icon: UsersIcon, group: "workspace" },
  { key: "billing", label: "Billing", icon: CreditCardIcon, group: "workspace" },
  { key: "paymentMethods", label: "Payment Methods", icon: WalletIcon, group: "workspace" },
  { key: "invoices", label: "Invoices", icon: FileTextIcon, group: "workspace" },
  { key: "usage", label: "Usage", icon: ActivityIcon, group: "workspace" },
  { key: "danger", label: "Danger Zone", icon: AlertTriangleIcon, group: "workspace" },
  { key: "profile", label: "Profile", icon: UserIcon, group: "account" },
];
