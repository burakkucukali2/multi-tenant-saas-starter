import { getLocale, getTranslations } from "next-intl/server";

import { getAdminOverviewAnalyticsData } from "@modules/admin/server/getAdminOverviewAnalyticsData";

import { AdminOverviewDashboard } from "./admin-overview-dashboard";
import { buildAdminOverviewViewModel } from "./build-overview-view-model";

export async function AdminOverviewDashboardServer() {
  const [payload, t, tStats, locale] = await Promise.all([
    getAdminOverviewAnalyticsData(),
    getTranslations("admin.overviewAnalytics"),
    getTranslations("admin.stats"),
    getLocale(),
  ]);

  const initialData = buildAdminOverviewViewModel(payload, t, tStats, locale);

  return <AdminOverviewDashboard payload={payload} initialData={initialData} />;
}
