"use client";

import { AnalyticsCard, ComparisonChart, TrendIndicator } from "@components/analytics";
import { kpiValueClass } from "@design-system/patterns/analytics";
import {
  aiUsageMetrics,
  featureAdoption,
  topProjects,
  topUsers,
  workspaceHealthScore,
} from "@mocks/dashboard";
import { useTranslations } from "next-intl";

export function AnalyticsInsights() {
  const t = useTranslations("dashboard.analytics.insights");

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <AnalyticsCard title={t("topProjects")}>
        <ul className="space-y-4">
          {topProjects.map((project) => (
            <li key={project.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{project.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t("activityScore")}: {project.activity}
                </p>
              </div>
              <TrendIndicator value={project.trend} />
            </li>
          ))}
        </ul>
      </AnalyticsCard>
      <AnalyticsCard title={t("topUsers")}>
        <ul className="space-y-4">
          {topUsers.map((user) => (
            <li key={user.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {user.actions} {t("actions")}
                </p>
              </div>
              <TrendIndicator value={user.trend} />
            </li>
          ))}
        </ul>
      </AnalyticsCard>
      <AnalyticsCard title={t("featureAdoption")}>
        <ComparisonChart items={featureAdoption} />
      </AnalyticsCard>
      <AnalyticsCard title={t("aiUsage")}>
        <ul className="space-y-4">
          {aiUsageMetrics.map((metric) => (
            <li key={metric.id} className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">{t(metric.id)}</span>
              <div className="text-right">
                <p className="text-sm font-semibold">
                  {metric.id === "tokens"
                    ? new Intl.NumberFormat(undefined, { notation: "compact" }).format(metric.value)
                    : new Intl.NumberFormat().format(metric.value)}
                </p>
                <TrendIndicator value={metric.trend} className="justify-end" />
              </div>
            </li>
          ))}
        </ul>
      </AnalyticsCard>
      <AnalyticsCard
        title={t("healthScore")}
        description={t("healthScoreDescription")}
        className="md:col-span-2 xl:col-span-1"
      >
        <div className="flex items-end gap-3">
          <p className={kpiValueClass}>{workspaceHealthScore}</p>
          <span className="pb-1 text-sm text-muted-foreground">/ 100</span>
        </div>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted/40">
          <div
            className="h-full rounded-full bg-chart-4 motion-safe:transition-[width] motion-safe:duration-[var(--duration-moderate)] motion-safe:ease-[var(--ease-emphasized)]"
            style={{ width: `${workspaceHealthScore}%` }}
          />
        </div>
      </AnalyticsCard>
    </div>
  );
}
