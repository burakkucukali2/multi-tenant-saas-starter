import { formatMetricName } from "@components/features/admin/usage/usage-utils";
import type { ChartDataPoint, DonutSegment } from "@components/analytics";
import type { AdminOverviewAnalyticsPayload } from "@modules/admin/types";
import type { AdminSubscription } from "@modules/admin/types";
import { formatNumber } from "@lib/formatters/string";

import type { AdminOverviewInviteStats, AdminOverviewKpi, AdminOverviewViewModel } from "./types";

type Translate = (key: string, values?: Record<string, string | number>) => string;

const STATUS_LABEL_KEYS: Record<AdminSubscription["status"], string> = {
  active: "statusActive",
  trialing: "statusTrialing",
  past_due: "statusPastDue",
  canceled: "statusCanceled",
  incomplete: "statusIncomplete",
};

function countByStatus(subscriptions: AdminSubscription[], t: Translate): DonutSegment[] {
  const counts = new Map<string, number>();
  for (const sub of subscriptions) {
    counts.set(sub.status, (counts.get(sub.status) ?? 0) + 1);
  }
  return [...counts.entries()].map(([status, value], index) => ({
    id: status,
    label: t(STATUS_LABEL_KEYS[status as AdminSubscription["status"]] ?? status),
    value,
    colorIndex: index,
  }));
}

function countByPlan(subscriptions: AdminSubscription[], t: Translate): DonutSegment[] {
  const counts = new Map<string, number>();
  for (const sub of subscriptions) {
    const key = sub.plan_name || "unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([plan, value], index) => ({
      id: plan,
      label: plan === "unknown" ? t("unknownPlan") : plan,
      value,
      colorIndex: index,
    }));
}

function usageMetricBars(payload: AdminOverviewAnalyticsPayload, t: Translate): ChartDataPoint[] {
  if (!payload.usageSummary) return [];
  return payload.usageSummary.by_metric.slice(0, 8).map((row) => ({
    label: t("metricLabel", { name: formatMetricName(row.metric) }),
    value: row.event_count,
  }));
}

export function buildAdminOverviewViewModel(
  payload: AdminOverviewAnalyticsPayload,
  t: Translate,
  tStats: Translate,
  locale: string
): AdminOverviewViewModel {
  const { stats } = payload;
  const pastDueDescription =
    stats.past_due > 0
      ? t("pastDueCount", { count: formatNumber(stats.past_due, locale) })
      : t("pastDueClear");

  const avgMembers =
    stats.total_workspaces > 0 ? stats.total_memberships / stats.total_workspaces : 0;

  const primaryKpis: AdminOverviewKpi[] = [
    { id: "total_users", label: tStats("totalUsers"), value: stats.total_users, format: "compact" },
    {
      id: "total_workspaces",
      label: tStats("totalWorkspaces"),
      value: stats.total_workspaces,
      format: "compact",
    },
    {
      id: "active_subs",
      label: tStats("activeSubscriptions"),
      value: stats.active_subscriptions,
      format: "compact",
    },
    {
      id: "past_due",
      label: tStats("pastDue"),
      value: stats.past_due,
      format: "number",
      description: pastDueDescription,
    },
  ];

  const secondaryKpis: AdminOverviewKpi[] = [
    {
      id: "total_memberships",
      label: tStats("totalMemberships"),
      value: stats.total_memberships,
      format: "compact",
    },
    {
      id: "avg_memberships",
      label: tStats("avgMemberships"),
      value: avgMembers,
      format: "number",
      description: t("avgMembersDescription", {
        value: formatNumber(avgMembers, locale),
      }),
    },
    {
      id: "usage_events",
      label: t("usageEventsKpi", { window: t(`usageWindows.${payload.usageWindowKey}`) }),
      value: payload.usageSummary?.total_events ?? 0,
      format: "compact",
      description: payload.usageSummary
        ? t("usageEventsDescription", {
            workspaces: formatNumber(payload.usageSummary.unique_workspaces, locale),
          })
        : t("usageUnavailable"),
    },
  ];

  const platformScale: ChartDataPoint[] = [
    { label: tStats("totalUsers"), value: stats.total_users },
    { label: tStats("totalWorkspaces"), value: stats.total_workspaces },
    { label: tStats("totalMemberships"), value: stats.total_memberships },
    { label: tStats("activeSubscriptions"), value: stats.active_subscriptions },
  ];

  const inviteStats: AdminOverviewInviteStats = {
    pending: stats.pending_invites,
    sent: stats.total_invites_sent,
    completed: Math.max(stats.total_invites_sent - stats.pending_invites, 0),
  };

  const topWorkspaces = [...payload.workspaces]
    .sort((a, b) => b.member_count - a.member_count)
    .slice(0, 5)
    .map((workspace) => ({
      id: workspace.id,
      name: workspace.name,
      memberCount: workspace.member_count,
      planName: workspace.plan_name,
      status: workspace.subscription_status,
    }));

  return {
    primaryKpis,
    secondaryKpis,
    platformScale,
    inviteStats,
    usageByMetric: usageMetricBars(payload, t),
    subscriptionByStatus: countByStatus(payload.subscriptions, t),
    subscriptionByPlan: countByPlan(payload.subscriptions, t),
    topWorkspaces,
    topUsageWorkspaces: payload.usageSummary?.top_workspaces.slice(0, 5) ?? [],
    hasUsage: Boolean(payload.usageSummary),
    usageWindowKey: payload.usageWindowKey,
  };
}
