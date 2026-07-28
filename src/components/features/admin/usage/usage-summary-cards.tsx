"use client";

import { useMemo } from "react";
import { StatCard } from "@components/features/admin/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card";
import type { AdminUsageSummary } from "@modules/admin/types";
import { ActivityIcon, AlertTriangleIcon, BarChart3Icon, BuildingIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { computeDefaultThreshold, formatMetricName } from "./usage-utils";
import { WorkspaceRow } from "./workspace-row";

interface UsageSummaryCardsProps {
  summary: AdminUsageSummary;
  windowLabel: string;
  abuseThreshold?: number;
}

function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground">{message}</p>;
}

export function UsageSummaryCards({
  summary,
  windowLabel,
  abuseThreshold,
}: UsageSummaryCardsProps) {
  const t = useTranslations("admin.usage.summaryCards");
  const threshold = useMemo(
    () => abuseThreshold ?? computeDefaultThreshold(summary),
    [abuseThreshold, summary]
  );

  const statCards = useMemo(
    () => [
      {
        id: "events",
        title: t("events", { window: windowLabel }),
        value: summary.total_events.toLocaleString(),
        icon: ActivityIcon,
        description: t("eventsDescription"),
      },
      {
        id: "workspaces",
        title: t("activeWorkspaces"),
        value: summary.unique_workspaces.toLocaleString(),
        icon: BuildingIcon,
        description: t("activeWorkspacesDescription", { window: windowLabel }),
      },
      {
        id: "metrics",
        title: t("metricsTracked"),
        value: summary.by_metric.length.toLocaleString(),
        icon: BarChart3Icon,
        description: t("metricsTrackedDescription"),
      },
      {
        id: "threshold",
        title: t("abuseThreshold"),
        value: threshold.toLocaleString(),
        icon: AlertTriangleIcon,
        description: t("abuseThresholdDescription"),
      },
    ],
    [t, windowLabel, summary, threshold]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(card => (
          <StatCard key={card.id} {...card} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">{t("volumeByMetric")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary.by_metric.length === 0 ? (
              <EmptyState message={t("noUsage")} />
            ) : (
              summary.by_metric.map(row => (
                <div
                  key={row.metric}
                  className="flex items-center justify-between text-sm tabular-nums"
                >
                  <span className="font-medium capitalize">{formatMetricName(row.metric)}</span>
                  <span className="text-muted-foreground">
                    {row.event_count.toLocaleString()} events · {row.total_value.toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">{t("topWorkspaces")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary.top_workspaces.length === 0 ? (
              <EmptyState message={t("noActivity")} />
            ) : (
              summary.top_workspaces.map(row => (
                <WorkspaceRow key={row.workspace_id} row={row} threshold={threshold} />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
