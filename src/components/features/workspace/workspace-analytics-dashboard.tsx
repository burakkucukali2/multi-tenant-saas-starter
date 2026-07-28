"use client";

import { dashboardContentClass, dashboardSectionClass } from "@design-system/layouts/dashboard";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";

import { AnalyticsOverview } from "./dashboard/analytics-overview";
import { SectionHeading } from "./dashboard/section-heading";

const AnalyticsPerformance = dynamic(
  () =>
    import("./dashboard/analytics-performance").then((module) => ({
      default: module.AnalyticsPerformance,
    })),
  { loading: () => null }
);

const AnalyticsInsights = dynamic(
  () =>
    import("./dashboard/analytics-insights").then((module) => ({
      default: module.AnalyticsInsights,
    })),
  { loading: () => null }
);

const AnalyticsActivity = dynamic(
  () =>
    import("./dashboard/analytics-activity").then((module) => ({
      default: module.AnalyticsActivity,
    })),
  { loading: () => null }
);

const AnalyticsResources = dynamic(
  () =>
    import("./dashboard/analytics-resources").then((module) => ({
      default: module.AnalyticsResources,
    })),
  { loading: () => null }
);

export function WorkspaceAnalyticsDashboard() {
  const t = useTranslations("dashboard.analytics.sections");

  return (
    <div className={dashboardContentClass}>
      <section className={dashboardSectionClass}>
        <SectionHeading title={t("overview")} />
        <AnalyticsOverview />
      </section>
      <section className={dashboardSectionClass}>
        <SectionHeading title={t("performance")} />
        <AnalyticsPerformance />
      </section>
      <section className={dashboardSectionClass}>
        <SectionHeading title={t("insights")} />
        <AnalyticsInsights />
      </section>
      <section className={dashboardSectionClass}>
        <SectionHeading title={t("activity")} />
        <AnalyticsActivity />
      </section>
      <section className={dashboardSectionClass}>
        <SectionHeading title={t("resources")} />
        <AnalyticsResources />
      </section>
    </div>
  );
}
