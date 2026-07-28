"use client";

import { MetricCard } from "@components/analytics";
import { dashboardKpiGridClass } from "@design-system/layouts/dashboard";
import { workspaceExecutiveKpis } from "@mocks/dashboard";
import { useTranslations } from "next-intl";

import type { MetricFormat } from "@components/analytics";

const KPI_CONFIG: Record<
  (typeof workspaceExecutiveKpis)[number]["id"],
  { labelKey: string; format: MetricFormat }
> = {
  "active-users": { labelKey: "activeUsers", format: "number" },
  "total-projects": { labelKey: "totalProjects", format: "number" },
  "api-requests": { labelKey: "apiRequests", format: "compact" },
  "storage-usage": { labelKey: "storageUsage", format: "bytes" },
};

export function AnalyticsOverview() {
  const t = useTranslations("dashboard.analytics");

  return (
    <div className={dashboardKpiGridClass}>
      {workspaceExecutiveKpis.map((kpi) => {
        const config = KPI_CONFIG[kpi.id];
        return (
          <MetricCard
            key={kpi.id}
            label={t(`kpis.${config.labelKey}`)}
            value={kpi.value}
            format={config.format}
            trend={kpi.trend}
            trendDirection={kpi.trend >= 0 ? "up" : "down"}
            trendLabel={t("vsLastPeriod")}
            sparkline={[...kpi.sparkline]}
            sparklineChartId={kpi.id}
          />
        );
      })}
    </div>
  );
}
