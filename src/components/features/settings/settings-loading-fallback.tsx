"use client";

import { AlertTriangleIcon, ChevronLeftIcon, MenuIcon, SettingsIcon, UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { usePathname } from "@/i18n/navigation";
import { Button } from "@components/ui/button";
import { PageContainer } from "@components/ui/page-container";
import { cn } from "@lib/utils";

import { SettingsTabSkeletonPanel } from "./settings-tab-skeletons";

const NAV_ITEMS = [
  { segment: "general", labelKey: "sidebar.general", icon: SettingsIcon, isDanger: false },
  { segment: "profile", labelKey: "sidebar.profile", icon: UserIcon, isDanger: false },
  { segment: "danger-zone", labelKey: "sidebar.dangerZone", icon: AlertTriangleIcon, isDanger: true },
] as const;

const SEGMENT_TO_TAB = {
  general: "general",
  profile: "profile",
  "danger-zone": "danger",
} as const;

type NavSegment = keyof typeof SEGMENT_TO_TAB;

function detectSegment(pathname: string): NavSegment {
  for (const item of NAV_ITEMS) {
    if (pathname.includes(`/settings/${item.segment}`)) return item.segment;
  }
  return "general";
}

export function SettingsLoadingFallback() {
  const pathname = usePathname();
  const t = useTranslations("settings");

  const activeSegment = detectSegment(pathname);
  const activeTab = SEGMENT_TO_TAB[activeSegment];

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex h-header shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon-sm" disabled aria-label={t("backToWorkspace")}>
            <ChevronLeftIcon />
          </Button>
          <p className="text-sm font-medium">{t("title")}</p>
        </div>
        <Button variant="ghost" size="icon-sm" disabled className="md:hidden">
          <MenuIcon />
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-52 shrink-0 flex-col border-r border-border bg-muted/30 md:flex">
          <nav className="flex-1 overflow-y-auto p-2 pt-3">
            <ul className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const isActive = item.segment === activeSegment;
                const Icon = item.icon;
                return (
                  <li key={item.segment}>
                    <div
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium",
                        isActive
                          ? item.isDanger
                            ? "bg-destructive/10 text-destructive"
                            : "bg-accent text-accent-foreground"
                          : item.isDanger
                            ? "text-destructive/70"
                            : "text-muted-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                      {t(item.labelKey)}
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main className="flex-1 overflow-y-auto">
          <PageContainer className="mx-auto max-w-4xl px-4 sm:px-6">
            <SettingsTabSkeletonPanel tab={activeTab} />
          </PageContainer>
        </main>
      </div>
    </div>
  );
}
