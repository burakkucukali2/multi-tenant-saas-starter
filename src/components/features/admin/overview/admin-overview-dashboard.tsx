"use client";

import type { AdminOverviewAnalyticsPayload } from "@modules/admin/types";

import { AdminOverviewCharts } from "./admin-overview-charts";
import { AdminOverviewDashboardSkeleton } from "./admin-overview-dashboard-skeleton";
import { OverviewChartsErrorBoundary } from "./overview-charts-error-boundary";
import { OverviewKpiGrid } from "./overview-kpi-grid";
import type { AdminOverviewViewModel } from "./types";
import { useAdminOverviewViewModel } from "./use-admin-overview-view-model";

type AdminOverviewDashboardProps = {
  payload: AdminOverviewAnalyticsPayload;
  initialData: AdminOverviewViewModel;
};

export function AdminOverviewDashboard({ payload, initialData }: AdminOverviewDashboardProps) {
  const data = useAdminOverviewViewModel(payload, initialData) ?? initialData;

  if (!data?.primaryKpis?.length) {
    return <AdminOverviewDashboardSkeleton />;
  }

  return (
    <div className="mb-8 space-y-8">
      <OverviewKpiGrid items={data.primaryKpis} />
      <OverviewKpiGrid items={data.secondaryKpis} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" />
      <OverviewChartsErrorBoundary>
        <AdminOverviewCharts data={data} />
      </OverviewChartsErrorBoundary>
    </div>
  );
}
