"use client";

import { useTranslations } from "next-intl";

import { CommonSidebar } from "@components/shared/common-sidebar";
import {
  isModifiedNavClick,
  useSidebarNavPush,
} from "@components/shared/sidebar-nav";
import {
  getSettingsTabHref,
  getSettingsTabNavKey,
} from "@modules/settings/hooks/useSettingsSidebar";
import { writeSettingsPendingTab } from "@modules/settings/settings-pending-tab-storage";
import { SETTINGS_TAB_META } from "@modules/settings/settings-tabs.config";
import type { SettingsTabGroup, SettingsTabKey } from "@modules/settings/settings-tabs.config";

import { SettingsSidebarLink } from "./settings-sidebar-link";

interface SettingsSidebarProps {
  slug: string;
  currentTab: SettingsTabKey;
  pendingTab: SettingsTabKey | null;
  sidebarOpen: boolean;
  onClose: () => void;
}

const TAB_LABEL_KEYS: Record<SettingsTabKey, string> = {
  general: "sidebar.general",
  members: "sidebar.members",
  billing: "sidebar.billing",
  paymentMethods: "sidebar.paymentMethods",
  invoices: "sidebar.invoices",
  usage: "sidebar.usage",
  danger: "sidebar.dangerZone",
  profile: "sidebar.profile",
};

const GROUP_LABEL_KEYS: Record<SettingsTabGroup, string> = {
  workspace: "sidebar.workspace",
  account: "sidebar.account",
};

const GROUPS: SettingsTabGroup[] = ["workspace", "account"];

export function SettingsSidebar({
  slug,
  currentTab,
  pendingTab,
  sidebarOpen,
  onClose,
}: SettingsSidebarProps) {
  const t = useTranslations("settings");
  const { getLinkClickHandler, isNavigatingTo } = useSidebarNavPush();

  return (
    <CommonSidebar
      open={sidebarOpen}
      showOverlay={sidebarOpen}
      onOverlayClick={onClose}
      containerClassName="absolute inset-y-0 left-0 z-sticky flex w-52 shrink-0 flex-col border-r border-border/60 bg-background transition-transform duration-[var(--duration-normal)] ease-[var(--ease-emphasized)] md:static md:translate-x-0 md:bg-muted/25"
      openClassName="translate-x-0"
      closedClassName="-translate-x-full"
      overlayClassName="fixed inset-0 z-20 bg-black/30 md:hidden"
    >
      <nav className="flex-1 overflow-y-auto p-2 pt-3 space-y-4">
        {GROUPS.map((group) => {
          const groupItems = SETTINGS_TAB_META.filter((item) => item.group === group);
          if (groupItems.length === 0) return null;
          return (
            <div key={group}>
              <p className="mb-1 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {t(GROUP_LABEL_KEYS[group])}
              </p>
              <ul className="space-y-0.5">
                {groupItems.map((item) => {
                  const isActive = item.key === currentTab;
                  const navKey = getSettingsTabNavKey(slug, item.key);
                  const href = getSettingsTabHref(slug, item.key);
                  const isPending = item.key === pendingTab || isNavigatingTo(navKey);

                  return (
                    <li key={item.key}>
                      <SettingsSidebarLink
                        label={t(TAB_LABEL_KEYS[item.key])}
                        href={href}
                        isActive={isActive}
                        isPending={isPending}
                        isDanger={item.key === "danger"}
                        Icon={item.icon}
                        onLinkClick={(event) => {
                          if (!isActive && !isModifiedNavClick(event)) {
                            writeSettingsPendingTab(slug, item.key);
                            onClose();
                          }
                          getLinkClickHandler(navKey, href, isActive)(event);
                        }}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
    </CommonSidebar>
  );
}
