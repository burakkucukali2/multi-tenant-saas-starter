import { Suspense } from "react";

import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { AdminOverviewDashboardServer } from "@components/features/admin/overview/admin-overview-dashboard-server";
import { AdminOverviewDashboardSkeleton } from "@components/features/admin/overview/admin-overview-dashboard-skeleton";
import { OverviewHeader } from "@components/features/admin/overview-header";
import { RecentSubscriptionsSkeleton } from "@components/features/admin/recent-subscriptions-skeleton";
import { RecentSubscriptionsServer } from "@components/features/admin/recent-subscriptions-server";
import { PageContainer } from "@components/ui/page-container";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "admin" });
}

export default function AdminOverviewPage() {
  return (
    <PageContainer>
      <OverviewHeader />
      <Suspense fallback={<AdminOverviewDashboardSkeleton />}>
        <AdminOverviewDashboardServer />
      </Suspense>
      <Suspense fallback={<RecentSubscriptionsSkeleton />}>
        <RecentSubscriptionsServer />
      </Suspense>
    </PageContainer>
  );
}
