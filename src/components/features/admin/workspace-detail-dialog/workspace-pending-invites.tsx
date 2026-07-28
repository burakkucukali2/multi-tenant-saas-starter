"use client";

import { Badge } from "@components/ui/badge";
import type { AdminWorkspaceInvite } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface WorkspacePendingInvitesProps {
  invites: AdminWorkspaceInvite[];
}

export function WorkspacePendingInvites({ invites }: WorkspacePendingInvitesProps) {
  const t = useTranslations("admin.workspaceDetailDialog");
  const pending = invites.filter(i => i.status === "pending");

  if (pending.length === 0) return null;

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-muted-foreground">
        {t("pendingInvites", { count: pending.length })}
      </p>
      <ul className="space-y-1.5">
        {pending.map(inv => (
          <li
            key={inv.id}
            className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
          >
            <span className="text-muted-foreground">{inv.email}</span>
            <Badge variant="outline" className="text-xs">
              {inv.role}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
