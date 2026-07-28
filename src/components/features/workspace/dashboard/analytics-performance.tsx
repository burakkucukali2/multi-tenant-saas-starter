"use client";

import { ActivityChart, AnalyticsCard, AreaChart, HeatmapChart, UsageChart } from "@components/analytics";
import {
  activityHeatmapCells,
  activityHeatmapColumns,
  activityHeatmapRows,
  activityTrendSeries,
  growthTrendData,
  usageTrendSeries,
} from "@mocks/dashboard";
import { useTranslations } from "next-intl";

export function AnalyticsPerformance() {
  const t = useTranslations("dashboard.analytics");

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <ActivityChart
          title={t("charts.activityTrend")}
          description={t("charts.activityTrendDescription")}
          series={activityTrendSeries}
        />
      </div>
      <AnalyticsCard title={t("charts.growth")} description={t("charts.growthDescription")}>
        <AreaChart data={growthTrendData} height={280} colorIndex={4} />
      </AnalyticsCard>
      <UsageChart
        title={t("charts.usageTrend")}
        description={t("charts.usageTrendDescription")}
        series={usageTrendSeries}
        className="xl:col-span-2"
      />
      <AnalyticsCard title={t("charts.heatmap")} description={t("charts.heatmapDescription")}>
        <HeatmapChart
          cells={activityHeatmapCells}
          rows={activityHeatmapRows}
          columns={activityHeatmapColumns}
          className="mt-0.5"
        />
      </AnalyticsCard>
    </div>
  );
}
