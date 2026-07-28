"use client";

import type { ReactNode } from "react";

import { Button } from "@components/ui/button";
import { PageContainer } from "@components/ui/page-container";
import { useSettingsSidebar } from "@modules/settings/hooks/useSettingsSidebar";
import type { SettingsTabKey } from "@modules/settings/settings-tabs.config";
import { ChevronLeftIcon, MenuIcon, XIcon } from "lucide-react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { SettingsSidebar } from "./shared/settings-sidebar";

interface SettingsStaticShellProps {
  currentTab: SettingsTabKey;
  children: ReactNode;
}

export function SettingsStaticShell({ currentTab, children }: SettingsStaticShellProps) {
  const router = useRouter();
  const t = useTranslations("settings");
  const { slug } = useParams<{ slug: string }>();
  const { sidebarOpen, toggle, close, pendingTab } = useSettingsSidebar(slug, currentTab);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex h-header shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => router.push({ pathname: "/workspaces/[slug]", params: { slug } })}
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
          slug={slug}
          currentTab={currentTab}
          pendingTab={pendingTab}
          sidebarOpen={sidebarOpen}
          onClose={close}
        />

        <main className="flex-1 overflow-y-auto">
          <PageContainer className="mx-auto max-w-4xl px-4 sm:px-6">{children}</PageContainer>
        </main>
      </div>
    </div>
  );
}
