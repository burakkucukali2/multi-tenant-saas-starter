"use client";

import { Badge } from "@components/ui/badge";
import type { AdminUserDetail } from "@modules/admin/types";
import { BuildingIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface WorkspaceListProps {
  workspaces: AdminUserDetail["workspaces"];
}

export function WorkspaceList({ workspaces }: WorkspaceListProps) {
  const t = useTranslations("admin.userDetailDialog");
  const tRole = useTranslations("common.roles");
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-muted-foreground">
        {t("workspaces", { count: workspaces.length })}
      </p>
      {workspaces.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noWorkspaces")}</p>
      ) : (
        <ul className="space-y-1.5">
          {workspaces.map(ws => (
            <li
              key={ws.id}
              className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
            >
              <span className="flex items-center gap-2">
                <BuildingIcon className="size-3.5 text-muted-foreground" />
                <span className="font-medium">{ws.name}</span>
                <span className="text-muted-foreground">/{ws.slug}</span>
              </span>
              <Badge variant="outline" className="text-xs">
                {ws.role === "owner" || ws.role === "admin" || ws.role === "member"
                  ? tRole(ws.role)
                  : ws.role}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
