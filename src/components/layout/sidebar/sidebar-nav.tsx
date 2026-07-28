"use client";

import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { cn } from "@lib/utils";
import {
  isWorkspaceSidebarNavItemActive,
  normalizeWorkspaceNavPathname,
  SIDEBAR_PRIMARY_NAV_GROUP_STACK_CLASS,
  SIDEBAR_PRIMARY_NAV_LIST_CLASS,
  SIDEBAR_PRIMARY_NAV_REGION_CLASS,
  SidebarNavRow,
  useSidebarNavPush,
} from "@components/shared/sidebar-nav";
import { SIDEBAR_NAV_BOTTOM, SIDEBAR_NAV_GROUPS } from "@modules/navigation/sidebar.config";

interface SidebarNavProps {
  currentSlug: string;
  open: boolean;
}

export function SidebarNav({ currentSlug, open }: SidebarNavProps) {
  const pathname = normalizeWorkspaceNavPathname(usePathname(), currentSlug);
  const t = useTranslations("sidebar");
  const { getLinkClickHandler, isNavigatingTo } = useSidebarNavPush();
  const bottomCandidates = SIDEBAR_NAV_BOTTOM.map(
    (item) => item.activePrefix?.(currentSlug) ?? item.href(currentSlug)
  );

  return (
    <nav className={SIDEBAR_PRIMARY_NAV_REGION_CLASS}>
      <div className={cn(SIDEBAR_PRIMARY_NAV_GROUP_STACK_CLASS, "min-h-0")}>
        {SIDEBAR_NAV_GROUPS.map((group) => {
          const candidateHrefs = group.items.map(
            (item) => item.activePrefix?.(currentSlug) ?? item.href(currentSlug)
          );

          return (
            <div key={group.labelKey}>
              {open && (
                <p className="mb-1 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t(group.labelKey)}
                </p>
              )}
              <ul className={SIDEBAR_PRIMARY_NAV_LIST_CLASS}>
                {group.items.map((item) => {
                  const href = item.href(currentSlug);
                  const activeHref = item.activePrefix?.(currentSlug) ?? href;
                  const Icon = item.icon;
                  const label = t(item.labelKey);
                  const isActive = isWorkspaceSidebarNavItemActive(
                    pathname,
                    activeHref,
                    candidateHrefs
                  );
                  const isPlaceholder = href === "#";

                  const typedHref = item.typedHref(currentSlug);

                  return (
                    <li key={item.labelKey}>
                      <SidebarNavRow
                        open={open}
                        label={label}
                        collapsedTitle={label}
                        isActive={isActive}
                        isPending={isNavigatingTo(href)}
                        href={typedHref}
                        onLinkClick={getLinkClickHandler(href, typedHref, isActive)}
                        Icon={Icon}
                        disabled={isPlaceholder}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-auto pt-2">
        <ul className={SIDEBAR_PRIMARY_NAV_LIST_CLASS}>
          {SIDEBAR_NAV_BOTTOM.map((item) => {
            const href = item.href(currentSlug);
            const activeHref = item.activePrefix?.(currentSlug) ?? href;
            const Icon = item.icon;
            const label = t(item.labelKey);
            const isActive = isWorkspaceSidebarNavItemActive(
              pathname,
              activeHref,
              bottomCandidates
            );

            const typedHref = item.typedHref(currentSlug);

            return (
              <li key={item.labelKey}>
                <SidebarNavRow
                  open={open}
                  label={label}
                  collapsedTitle={label}
                  isActive={isActive}
                  isPending={isNavigatingTo(href)}
                  href={typedHref}
                  onLinkClick={getLinkClickHandler(href, typedHref, isActive)}
                  Icon={Icon}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
