import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";

import type { Role } from "@lib/rbac/types";
import { canAccessSettingsTab } from "@modules/settings/settings-access";
import type { SettingsTabKey } from "@modules/settings/settings-tabs.config";

export async function ensureSettingsTabAccess(
  slug: string,
  role: Role,
  tab: SettingsTabKey
): Promise<void> {
  if (!canAccessSettingsTab(role, tab)) {
    redirect({
      href: { pathname: "/workspaces/[slug]/settings", params: { slug } },
      locale: await getLocale(),
    });
  }
}
