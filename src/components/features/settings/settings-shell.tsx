"use client";

import type { ComponentType } from "react";

import { Button } from "@components/ui/button";
import { PageContainer } from "@components/ui/page-container";
import { useSettingsSidebar } from "@modules/settings/hooks/useSettingsSidebar";
import { SETTINGS_TAB_KEYS } from "@modules/settings/settings-tabs.config";
import type { SettingsTabKey } from "@modules/settings/settings-tabs.config";
import type { SettingsData } from "@modules/settings/types";
import { ChevronLeftIcon, MenuIcon, XIcon } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { SettingsBillingTab } from "./billing/settings-billing-tab";
import { SettingsDangerTab } from "./danger/settings-danger-tab";
import { SettingsGeneralTab } from "./general/settings-general-tab";
import { SettingsInvoicesTab } from "./invoices/settings-invoices-tab";
import { SettingsMembersTab } from "./members/settings-members-tab";
import { SettingsPaymentMethodsTab } from "./payment-methods/settings-payment-methods-tab";
import { SettingsProfileTab } from "./profile/settings-profile-tab";
import { SettingsSidebar } from "./shared/settings-sidebar";
import { SettingsTabSkeletonPanel } from "./settings-tab-skeletons";
import { SettingsUsageTab } from "./usage/settings-usage-tab";

const TAB_COMPONENTS: Record<SettingsTabKey, ComponentType<SettingsData>> = {
  general: SettingsGeneralTab,
  members: SettingsMembersTab,
  billing: SettingsBillingTab,
  paymentMethods: SettingsPaymentMethodsTab,
  invoices: SettingsInvoicesTab,
  usage: SettingsUsageTab,
  danger: SettingsDangerTab,
  profile: SettingsProfileTab,
};

const VALID_TABS = new Set<string>(SETTINGS_TAB_KEYS);

interface SettingsShellProps extends SettingsData {
  activeTab: string;
}

export function SettingsShell(props: SettingsShellProps) {
  const { workspace, activeTab } = props;
  const router = useRouter();
  const t = useTranslations("settings");

  const currentTab = (VALID_TABS.has(activeTab) ? activeTab : "general") as SettingsTabKey;
  const { sidebarOpen, toggle, close, pendingTab } = useSettingsSidebar(workspace.slug, currentTab);

  const ActiveTab = TAB_COMPONENTS[currentTab];

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex h-header shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => router.push({ pathname: "/workspaces/[slug]", params: { slug: workspace.slug } })}
            aria-label={t("backToWorkspace")}
          >
            <ChevronLeftIcon />
          </Button>
          <h1 className="text-sm font-medium">{t("title")}</h1>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={toggle}
          aria-label={t("toggleNav")}
        >
          {sidebarOpen ? <XIcon /> : <MenuIcon />}
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <SettingsSidebar
          slug={workspace.slug}
          currentTab={currentTab}
          pendingTab={pendingTab}
          sidebarOpen={sidebarOpen}
          onClose={close}
        />

        <main className="flex-1 overflow-y-auto">
          <PageContainer className="mx-auto max-w-4xl px-4 sm:px-6">
            {pendingTab ? <SettingsTabSkeletonPanel tab={pendingTab} /> : <ActiveTab {...props} />}
          </PageContainer>
        </main>
      </div>
    </div>
  );
}
