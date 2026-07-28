"use client";

import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { NAV_ITEMS } from "@components/layout/config";
import {
  isAdminSidebarNavItemActive,
  SIDEBAR_PRIMARY_NAV_LIST_CLASS,
  SIDEBAR_PRIMARY_NAV_REGION_CLASS,
  SidebarNavRow,
  useSidebarNavPush,
} from "@components/shared/sidebar-nav";

const ADMIN_NAV_MATCH = NAV_ITEMS.map(({ href, exact }) => ({ href, exact }));

interface AdminSidebarNavProps {
  open: boolean;
}

export function AdminSidebarNav({ open }: AdminSidebarNavProps) {
  const pathname = usePathname();
  const t = useTranslations("admin.sidebar");
  const capabilities = useAdminCapabilities();
  const { getLinkClickHandler, isNavigatingTo } = useSidebarNavPush();

  const visibleNavItems = NAV_ITEMS.filter(
    item => !item.requiredCapability || capabilities[item.requiredCapability]
  );

  return (
    <nav className={SIDEBAR_PRIMARY_NAV_REGION_CLASS}>
      <ul className={SIDEBAR_PRIMARY_NAV_LIST_CLASS}>
        {visibleNavItems.map(({ labelKey, href, icon: Icon }) => {
          const isActive = isAdminSidebarNavItemActive(pathname, href, ADMIN_NAV_MATCH);
          const label = t(`nav.${labelKey}`);

          return (
            <li key={href}>
              <SidebarNavRow
                open={open}
                label={label}
                collapsedTitle={label}
                isActive={isActive}
                isPending={isNavigatingTo(href)}
                href={href}
                onLinkClick={getLinkClickHandler(href, href, isActive)}
                Icon={Icon}
              />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
