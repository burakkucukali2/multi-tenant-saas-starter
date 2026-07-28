import { Suspense } from "react";

import {
  AdminPagination,
  AdminPanelTitleGroup,
  UsageEventsTable,
  UsageFilter,
  UsageSkeleton,
  UsageSummaryCards,
  resolveWindowSince,
  windowLabelFrom,
} from "@components/features/admin";
import { Card, CardContent } from "@components/ui/card";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminUsageData } from "@modules/admin/server/getAdminUsageData";
import { getTranslations } from "next-intl/server";

const PAGE_SIZE = 50;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminUsage" });
}

interface AdminUsagePageProps {
  searchParams: Promise<{
    page?: string;
    metric?: string;
    eventType?: string;
    workspaceId?: string;
    userId?: string;
    window?: string;
  }>;
}

interface UsageContentProps {
  page: number;
  metric: string | undefined;
  eventType: string | undefined;
  workspaceId: string | undefined;
  userId: string | undefined;
  since: string | null;
  windowLabel: string;
}

async function UsageContent({
  page,
  metric,
  eventType,
  workspaceId,
  userId,
  since,
  windowLabel,
}: UsageContentProps) {
  const { summary, events } = await getAdminUsageData({
    page,
    pageSize: PAGE_SIZE,
    metric,
    eventType,
    workspaceId,
    userId,
    since: since ?? undefined,
  });

  const metricOptions = summary.by_metric.map(m => m.metric);

  return (
    <>
      <div className="mb-6">
        <UsageSummaryCards summary={summary} windowLabel={windowLabel} />
      </div>

      <div className="mb-4">
        <Suspense>
          <UsageFilter metrics={metricOptions} />
        </Suspense>
      </div>

      <Card className="overflow-hidden p-0">
        <CardContent className="p-0">
          <UsageEventsTable events={events.events} />
        </CardContent>
        <AdminPagination total={events.total} pageSize={PAGE_SIZE} currentPage={page} />
      </Card>
    </>
  );
}

export default async function AdminUsagePage({ searchParams }: AdminUsagePageProps) {
  const t = await getTranslations("admin.usage");
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const since = resolveWindowSince(params.window);
  const windowLabel = windowLabelFrom(params.window);

  return (
    <PageContainer>
      <AdminPanelTitleGroup title={t("title")} subtitle={t("description")} />

      <Suspense
        key={`${page}-${params.metric}-${params.eventType}-${params.workspaceId}-${params.userId}-${params.window}`}
        fallback={<UsageSkeleton />}
      >
        <UsageContent
          page={page}
          metric={params.metric}
          eventType={params.eventType}
          workspaceId={params.workspaceId}
          userId={params.userId}
          since={since}
          windowLabel={windowLabel}
        />
      </Suspense>
    </PageContainer>
  );
}
