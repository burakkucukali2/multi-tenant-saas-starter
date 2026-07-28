import { createElement, type ComponentType } from "react";

import type { SettingsTabKey } from "@modules/settings/settings-tabs.config";

import { SettingsBillingTabSkeleton } from "./billing/settings-billing-tab-skeleton";
import { SettingsDangerTabSkeleton } from "./danger/settings-danger-tab-skeleton";
import { SettingsGeneralTabSkeleton } from "./general/settings-general-tab-skeleton";
import { SettingsInvoicesTabSkeleton } from "./invoices/settings-invoices-tab-skeleton";
import { SettingsMembersTabSkeleton } from "./members/settings-members-tab-skeleton";
import { SettingsPaymentMethodsTabSkeleton } from "./payment-methods/settings-payment-methods-tab-skeleton";
import { SettingsProfileTabSkeleton } from "./profile/settings-profile-tab-skeleton";
import { SettingsUsageTabSkeleton } from "./usage/settings-usage-tab-skeleton";

export const SETTINGS_TAB_SKELETONS: Record<SettingsTabKey, ComponentType> = {
  general: SettingsGeneralTabSkeleton,
  members: SettingsMembersTabSkeleton,
  billing: SettingsBillingTabSkeleton,
  paymentMethods: SettingsPaymentMethodsTabSkeleton,
  invoices: SettingsInvoicesTabSkeleton,
  usage: SettingsUsageTabSkeleton,
  danger: SettingsDangerTabSkeleton,
  profile: SettingsProfileTabSkeleton,
};

export function getSettingsTabSkeleton(tab: SettingsTabKey): ComponentType {
  return SETTINGS_TAB_SKELETONS[tab];
}

interface SettingsTabSkeletonPanelProps {
  tab: SettingsTabKey;
}

export function SettingsTabSkeletonPanel({ tab }: SettingsTabSkeletonPanelProps) {
  return createElement(SETTINGS_TAB_SKELETONS[tab]);
}
