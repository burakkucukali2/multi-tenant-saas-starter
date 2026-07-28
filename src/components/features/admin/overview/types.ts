import type { ChartDataPoint, DonutSegment } from "@components/analytics";
import type { MetricFormat } from "@components/analytics";
import type { AdminUsageTopWorkspace } from "@modules/admin/types";

export type AdminOverviewKpi = {
  id: string;
  label: string;
  value: number;
  format: MetricFormat;
  description?: string;
};

export type AdminOverviewInviteStats = {
  pending: number;
  sent: number;
  completed: number;
};

export type AdminOverviewWorkspaceRow = {
  id: string;
  name: string;
  memberCount: number;
  planName: string | null;
  status: string | null;
};

export type AdminOverviewViewModel = {
  primaryKpis: AdminOverviewKpi[];
  secondaryKpis: AdminOverviewKpi[];
  platformScale: ChartDataPoint[];
  inviteStats: AdminOverviewInviteStats;
  usageByMetric: ChartDataPoint[];
  subscriptionByStatus: DonutSegment[];
  subscriptionByPlan: DonutSegment[];
  topWorkspaces: AdminOverviewWorkspaceRow[];
  topUsageWorkspaces: AdminUsageTopWorkspace[];
  hasUsage: boolean;
  usageWindowKey: string;
};
