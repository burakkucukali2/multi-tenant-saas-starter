"use client";

import { useEffect, useState } from "react";

import type { NavHref } from "@components/shared/sidebar-nav";
import {
  clearSettingsPendingTab,
  readSettingsPendingTab,
} from "@modules/settings/settings-pending-tab-storage";
import type { SettingsTabKey } from "@modules/settings/settings-tabs.config";

const DEDICATED_SETTINGS_PATHS: Partial<
  Record<
    SettingsTabKey,
    | "/workspaces/[slug]/settings/billing"
    | "/workspaces/[slug]/settings/payment-methods"
    | "/workspaces/[slug]/settings/invoices"
  >
> = {
  billing: "/workspaces/[slug]/settings/billing",
  paymentMethods: "/workspaces/[slug]/settings/payment-methods",
  invoices: "/workspaces/[slug]/settings/invoices",
};

export function getSettingsTabNavKey(slug: string, tab: SettingsTabKey): string {
  return `${slug}:${tab}`;
}

export function getSettingsTabHref(slug: string, tab: SettingsTabKey): NavHref {
  const dedicatedPath = DEDICATED_SETTINGS_PATHS[tab];
  if (dedicatedPath) {
    return { pathname: dedicatedPath, params: { slug } };
  }
  return { pathname: "/workspaces/[slug]/settings", params: { slug }, query: { tab } };
}

export function useSettingsSidebar(slug: string, currentTab: SettingsTabKey) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingTab, setPendingTab] = useState<SettingsTabKey | null>(() =>
    readSettingsPendingTab(slug)
  );

  if (pendingTab !== null && pendingTab === currentTab) {
    setPendingTab(null);
  }

  useEffect(() => {
    if (pendingTab !== null && pendingTab === currentTab) {
      clearSettingsPendingTab(slug);
    }
  }, [currentTab, pendingTab, slug]);

  const activePendingTab = pendingTab === currentTab ? null : pendingTab;

  function open() {
    setSidebarOpen(true);
  }

  function close() {
    setSidebarOpen(false);
  }

  function toggle() {
    setSidebarOpen((value) => !value);
  }

  return { sidebarOpen, open, close, toggle, currentTab, pendingTab: activePendingTab };
}
