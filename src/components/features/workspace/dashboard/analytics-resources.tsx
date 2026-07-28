"use client";

import {
  AnalyticsCard,
  BarChart,
  DonutChart,
  formatMetricValue,
  LineChart,
  StackedBarChart,
} from "@components/analytics";
import {
  apiUsageBars,
  processingStackedCategories,
  processingStackedSeries,
  requestTrendData,
  storageSegments,
  workspaceExecutiveKpis,
} from "@mocks/dashboard";
import { useTranslations } from "next-intl";

export function AnalyticsResources() {
  const t = useTranslations("dashboard.analytics.resources");
  const storageKpi = workspaceExecutiveKpis.find((kpi) => kpi.id === "storage-usage");

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <AnalyticsCard title={t("storage")} className="md:col-span-2">
        <DonutChart
          segments={storageSegments}
          centerLabel={t("storageCenter")}
          centerValue={
            storageKpi ? formatMetricValue(storageKpi.value, "bytes") : undefined
          }
        />
      </AnalyticsCard>
      <AnalyticsCard title={t("apiUsage")}>
        <BarChart data={apiUsageBars} height={200} colorIndex={0} className="pt-1" />
      </AnalyticsCard>
      <AnalyticsCard title={t("processing")}>
        <StackedBarChart
          categories={processingStackedCategories}
          series={processingStackedSeries}
          height={180}
        />
      </AnalyticsCard>
      <AnalyticsCard title={t("requests")} className="xl:col-span-2">
        <LineChart data={requestTrendData} height={200} colorIndex={3} showGrid={false} showAxis={false} />
      </AnalyticsCard>
    </div>
  );
}
