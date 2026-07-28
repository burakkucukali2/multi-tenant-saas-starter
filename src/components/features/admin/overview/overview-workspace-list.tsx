"use client";

import { SubscriptionStatusBadge } from "@components/features/admin/subscription-status-badge";
import type { SubscriptionStatus } from "@components/features/admin/types";
import { cn } from "@lib/utils";
import type { AdminUsageTopWorkspace } from "@modules/admin/types";
import { useTranslations } from "next-intl";

import { useOverviewFormat } from "./use-overview-format";
import type { AdminOverviewWorkspaceRow } from "./types";

type OverviewWorkspaceListProps =
  | {
      variant: "members";
      workspaces: AdminOverviewWorkspaceRow[];
      className?: string;
    }
  | {
      variant: "usage";
      usageWorkspaces: AdminUsageTopWorkspace[];
      className?: string;
    };

export function OverviewWorkspaceList(props: OverviewWorkspaceListProps) {
  const t = useTranslations("admin.overviewAnalytics");
  const { formatCount } = useOverviewFormat();
  const className = props.className;

  if (props.variant === "usage") {
    const usageWorkspaces = props.usageWorkspaces;
    if (!usageWorkspaces.length) {
      return <p className="text-sm text-muted-foreground">{t("noUsageActivity")}</p>;
    }
    return (
      <ul className={cn("space-y-3", className)}>
        {usageWorkspaces.map((row) => (
          <li key={row.workspace_id} className="flex items-center justify-between gap-3 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">{row.workspace_name ?? row.workspace_slug}</p>
              <p className="text-xs text-muted-foreground">
                {t("usageRowMeta", {
                  events: formatCount(row.event_count),
                  metrics: formatCount(row.distinct_metrics),
                })}
              </p>
            </div>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {formatCount(row.total_value)}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  const workspaces = props.workspaces;
  if (workspaces.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("noWorkspaces")}</p>;
  }

  return (
    <ul className={cn("space-y-3", className)}>
      {workspaces.map((workspace) => (
        <li key={workspace.id} className="flex items-center justify-between gap-3 text-sm">
          <div className="min-w-0">
            <p className="truncate font-medium">{workspace.name}</p>
            <p className="text-xs text-muted-foreground">
              {workspace.planName ?? t("noPlan")} ·{" "}
              {t("memberCount", { count: formatCount(workspace.memberCount) })}
            </p>
          </div>
          {workspace.status ? (
            <SubscriptionStatusBadge status={workspace.status as SubscriptionStatus} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
