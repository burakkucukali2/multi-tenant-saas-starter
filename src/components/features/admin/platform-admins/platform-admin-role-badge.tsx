"use client";

import { Badge } from "@components/ui/badge";
import type { PlatformRole } from "@lib/rbac/platform";
import { useTranslations } from "next-intl";

export function PlatformAdminRoleBadge({ role }: { role: PlatformRole }) {
  const t = useTranslations("admin.platformAdmins.roles");
  const variant =
    role === "super_admin" ? "default" : role === "platform_admin" ? "secondary" : "outline";
  return <Badge variant={variant}>{t(role)}</Badge>;
}
