"use client";

import { Badge } from "@components/ui/badge";
import { useTranslations } from "next-intl";

export function PlatformAdminStatusBadge({ disabled }: { disabled: boolean }) {
  const t = useTranslations("admin.platformAdmins.status");
  return (
    <Badge variant={disabled ? "destructive" : "secondary"}>
      {disabled ? t("disabled") : t("active")}
    </Badge>
  );
}
