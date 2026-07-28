"use client";

import { SubscriptionStatusBadge } from "@components/features/admin/subscription-status-badge";
import { WorkspaceMembersCell } from "@components/features/admin/workspaces-table/workspace-members-cell";
import { WorkspaceNameCell } from "@components/features/admin/workspaces-table/workspace-name-cell";
import { WorkspacePlanCell } from "@components/features/admin/workspaces-table/workspace-plan-cell";
import { Button } from "@components/ui/button";
import { CopyButton } from "@components/ui/copy-button";
import { TableCell, TableRow } from "@components/ui/table";
import type { AdminWorkspace } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";

interface WorkspaceRowProps {
  workspace: AdminWorkspace;
  onView: (workspaceId: string) => void;
}

export function WorkspaceRow({ workspace: ws, onView }: WorkspaceRowProps) {
  const t = useTranslations("admin.workspaces");
  const locale = useLocale();
  return (
    <TableRow key={ws.id}>
      <TableCell>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs text-muted-foreground">{ws.id.slice(0, 8)}…</span>
          <CopyButton value={ws.id} title={t("copyId")} />
        </div>
      </TableCell>
      <WorkspaceNameCell name={ws.name} slug={ws.slug} isBanned={ws.is_banned} />
      <WorkspacePlanCell
        planName={ws.plan_name}
        priceAmount={ws.price_amount}
        currency={ws.currency}
        planInterval={ws.plan_interval}
      />
      <TableCell>
        <SubscriptionStatusBadge status={ws.subscription_status} />
      </TableCell>
      <WorkspaceMembersCell memberCount={ws.member_count} />
      <TableCell className="text-muted-foreground">
        {new Date(ws.created_at).toLocaleDateString(locale)}
      </TableCell>
      <TableCell>
        <Button variant="ghost" size="sm" onClick={() => onView(ws.id)}>
          {t("view")}
        </Button>
      </TableCell>
    </TableRow>
  );
}
