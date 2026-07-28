"use client";

import type { AdminWorkspaceDetail } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";

interface WorkspaceHeaderCardProps {
  workspace: AdminWorkspaceDetail["workspace"];
}

export function WorkspaceHeaderCard({ workspace }: WorkspaceHeaderCardProps) {
  const t = useTranslations("admin.workspaceDetailDialog");
  const locale = useLocale();

  return (
    <div className="rounded-lg border border-border p-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold">{workspace.name}</p>
          <p className="text-sm text-muted-foreground">/{workspace.slug}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          {t("created", { date: new Date(workspace.created_at).toLocaleDateString(locale) })}
        </p>
      </div>
    </div>
  );
}
