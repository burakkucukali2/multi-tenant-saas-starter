import type { ComponentType } from "react";

import {
  CreditCardIcon,
  FolderIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";

import type { NavHref } from "@components/shared/sidebar-nav";

export type SidebarNavItem = {
  labelKey: string;
  href: (slug: string) => string;
  typedHref: (slug: string) => NavHref;
  icon: ComponentType<{ className?: string }>;
  activePrefix?: (slug: string) => string;
};

export type SidebarNavGroup = {
  labelKey: string;
  items: SidebarNavItem[];
};

export const SIDEBAR_NAV_GROUPS: SidebarNavGroup[] = [
  {
    labelKey: "general",
    items: [
      {
        labelKey: "dashboard",
        href: (slug) => `/workspaces/${slug}`,
        typedHref: (slug) => ({ pathname: "/workspaces/[slug]", params: { slug } }),
        icon: LayoutDashboardIcon,
      },
      {
        labelKey: "projects",
        href: (slug) => `/workspaces/${slug}/projects`,
        typedHref: (slug) => ({ pathname: "/workspaces/[slug]/projects", params: { slug } }),
        icon: FolderIcon,
      },
    ],
  },
  {
    labelKey: "collaboration",
    items: [
      {
        labelKey: "members",
        href: (slug) => `/workspaces/${slug}/members`,
        typedHref: (slug) => ({ pathname: "/workspaces/[slug]/members", params: { slug } }),
        icon: UsersIcon,
      },
    ],
  },
  {
    labelKey: "operations",
    items: [
      {
        labelKey: "billingOverview",
        href: (slug) => `/workspaces/${slug}/billing/subscription`,
        typedHref: (slug) => ({ pathname: "/workspaces/[slug]/billing/subscription", params: { slug } }),
        icon: CreditCardIcon,
        activePrefix: (slug) => `/workspaces/${slug}/billing`,
      },
    ],
  },
  {
    labelKey: "configuration",
    items: [
      {
        labelKey: "settings",
        href: (slug) => `/workspaces/${slug}/settings/general`,
        typedHref: (slug) => ({ pathname: "/workspaces/[slug]/settings/general", params: { slug } }),
        icon: SettingsIcon,
        activePrefix: (slug) => `/workspaces/${slug}/settings`,
      },
    ],
  },
];

export const SIDEBAR_NAV_BOTTOM: SidebarNavItem[] = [];
