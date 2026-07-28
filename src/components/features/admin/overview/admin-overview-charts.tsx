"use client";

import {
  AnalyticsCard,
  BarChart,
  ChartEmptyState,
  DonutChart,
} from "@components/analytics";
import { dashboardSectionClass } from "@design-system/layouts/dashboard";
import { useTranslations } from "next-intl";

import { OverviewInvitesPanel } from "./overview-invites-panel";
import { OverviewSectionHeading } from "./section-heading";
import { OverviewWorkspaceList } from "./overview-workspace-list";
import type { AdminOverviewViewModel } from "./types";

type AdminOverviewChartsProps = {
  data: AdminOverviewViewModel;
};

export function AdminOverviewCharts({ data }: AdminOverviewChartsProps) {
  const t = useTranslations("admin.overviewAnalytics");
  const usageWindow = t(`usageWindows.${data.usageWindowKey}`);

  return (
    <div className="space-y-8">
      <section className={dashboardSectionClass}>
        <OverviewSectionHeading
          title={t("sections.platformOverview")}
          description={t("sections.platformOverviewDescription")}
        />
        <AnalyticsCard>
          <BarChart data={data.platformScale} height={220} colorIndex={0} />
        </AnalyticsCard>
      </section>

      <OverviewInvitesPanel stats={data.inviteStats} />

      {data.hasUsage ? (
        <section className={dashboardSectionClass}>
          <OverviewSectionHeading
            title={t("sections.platformActivity")}
            description={t("sections.platformActivityDescription")}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <AnalyticsCard title={t("usageByMetric")} description={t("usageByMetricDescription", { window: usageWindow })}>
              {data.usageByMetric.length > 0 ? (
                <BarChart data={data.usageByMetric} height={240} colorIndex={2} />
              ) : (
                <ChartEmptyState title={t("noUsageMetrics")} />
              )}
            </AnalyticsCard>
            <AnalyticsCard title={t("topUsageWorkspaces")} description={t("topUsageWorkspacesDescription")}>
              <OverviewWorkspaceList variant="usage" usageWorkspaces={data.topUsageWorkspaces} />
            </AnalyticsCard>
          </div>
        </section>
      ) : null}

      <section className={dashboardSectionClass}>
        <OverviewSectionHeading
          title={t("sections.billingDistribution")}
          description={t("sections.billingDistributionDescription")}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <AnalyticsCard title={t("subscriptionsByStatus")} description={t("subscriptionsByStatusDescription")}>
            {data.subscriptionByStatus.length > 0 ? (
              <DonutChart segments={data.subscriptionByStatus} size={200} />
            ) : (
              <ChartEmptyState title={t("noSubscriptions")} />
            )}
          </AnalyticsCard>
          <AnalyticsCard title={t("subscriptionsByPlan")} description={t("subscriptionsByPlanDescription")}>
            {data.subscriptionByPlan.length > 0 ? (
              <DonutChart segments={data.subscriptionByPlan} size={200} />
            ) : (
              <ChartEmptyState title={t("noSubscriptions")} />
            )}
          </AnalyticsCard>
        </div>
      </section>

      <section className={dashboardSectionClass}>
        <OverviewSectionHeading
          title={t("sections.workspaceActivity")}
          description={t("sections.workspaceActivityDescription")}
        />
        <AnalyticsCard title={t("largestWorkspaces")} description={t("largestWorkspacesDescription")}>
          <OverviewWorkspaceList variant="members" workspaces={data.topWorkspaces} />
        </AnalyticsCard>
      </section>
    </div>
  );
}
