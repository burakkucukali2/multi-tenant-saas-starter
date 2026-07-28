"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { Button } from "@components/ui/button";
import { PageContainer } from "@components/ui/page-container";
import { CommonSidebar } from "@components/shared/common-sidebar";
import { cn } from "@lib/utils";
import { ChevronLeftIcon, LoaderCircleIcon, MenuIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { isModifiedNavClick, type NavHref, useSidebarNavPush } from "@components/shared/sidebar-nav";
import { SETTINGS_NAV_ITEMS } from "@components/features/settings/settings-nav.config";

interface SettingsNavShellProps {
  children: ReactNode;
}

export function SettingsNavShell({ children }: SettingsNavShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { slug } = useParams<{ slug: string }>();
  const t = useTranslations("settings");
  const { getLinkClickHandler, isNavigatingTo } = useSidebarNavPush();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
          <p className="text-sm font-medium">{t("title")}</p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label={t("toggleNav")}
        >
          {sidebarOpen ? <XIcon /> : <MenuIcon />}
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <CommonSidebar
          open={sidebarOpen}
          showOverlay={sidebarOpen}
          onOverlayClick={() => setSidebarOpen(false)}
          containerClassName="absolute inset-y-0 left-0 z-30 flex w-52 shrink-0 flex-col border-r border-border bg-background transition-transform duration-200 ease-in-out md:static md:translate-x-0 md:bg-muted/30"
          openClassName="translate-x-0"
          closedClassName="-translate-x-full"
          overlayClassName="fixed inset-0 z-20 bg-black/30 md:hidden"
        >
          <nav className="flex-1 overflow-y-auto p-2 pt-3">
            <ul className="space-y-0.5">
              {SETTINGS_NAV_ITEMS.map((item) => {
                const key = `/workspaces/${slug}/settings/${item.segment}`;
                const typedHref = {
                  pathname: `/workspaces/[slug]/settings/${item.segment}`,
                  params: { slug },
                } as NavHref;
                const isActive = pathname.includes(`/settings/${item.segment}`);
                const isPending = isNavigatingTo(key);
                const Icon = item.icon;

                if (isActive && !isPending) {
                  return (
                    <li key={item.key}>
                      <span
                        aria-current="page"
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors",
                          item.isDanger
                            ? "bg-destructive/10 text-destructive"
                            : "bg-accent text-accent-foreground"
                        )}
                      >
                        <Icon className="size-4" />
                        {t(item.labelKey)}
                      </span>
                    </li>
                  );
                }

                return (
                  <li key={item.key}>
                    <Link
                      href={typedHref as Parameters<typeof Link>[0]["href"]}
                      onClick={(event) => {
                        if (!isActive && !isModifiedNavClick(event)) {
                          setSidebarOpen(false);
                        }
                        getLinkClickHandler(key, typedHref, isActive)(event);
                      }}
                      aria-busy={isPending}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors",
                        isPending && "pointer-events-none cursor-wait opacity-90",
                        item.isDanger
                          ? "text-destructive/70 hover:bg-destructive/10 hover:text-destructive"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      {isPending ? (
                        <LoaderCircleIcon className="size-4 animate-spin" />
                      ) : (
                        <Icon className="size-4" />
                      )}
                      {t(item.labelKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </CommonSidebar>

        <main className="flex-1 overflow-y-auto">
          <PageContainer className="mx-auto max-w-4xl px-4 sm:px-6">{children}</PageContainer>
        </main>
      </div>
    </div>
  );
}
