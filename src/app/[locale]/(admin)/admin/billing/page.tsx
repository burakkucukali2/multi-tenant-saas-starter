import { Suspense } from "react";

import {
  AdminListTableToolbar,
  AdminPagination,
  AdminPanelTitleGroup,
  BillingFilter,
  SubscriptionsTable,
  SubscriptionsTableSkeleton,
} from "@components/features/admin";
import { Card, CardContent } from "@components/ui/card";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminBillingData } from "@modules/admin/server/getAdminBillingData";
import { getTranslations } from "next-intl/server";

const PAGE_SIZE = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminBilling" });
}

interface AdminBillingPageProps {
  searchParams: Promise<{ status?: string; page?: string }>;
}

interface BillingContentProps {
  page: number;
  status: string | undefined;
}

async function BillingContent({ page, status }: BillingContentProps) {
  const { subscriptions, total } = await getAdminBillingData({ page, status });

  return (
    <>
      <CardContent className="p-0">
        <SubscriptionsTable subscriptions={subscriptions} />
      </CardContent>
      <AdminPagination total={total} pageSize={PAGE_SIZE} currentPage={page} />
    </>
  );
}

export default async function AdminBillingPage({ searchParams }: AdminBillingPageProps) {
  const t = await getTranslations("admin.billing");
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const status = params.status;

  return (
    <PageContainer>
      <div className="mb-4 flex flex-col gap-4">
        <AdminPanelTitleGroup title={t("title")} />
        <Suspense>
          <BillingFilter />
        </Suspense>
      </div>

      <Card className="overflow-hidden p-0">
        <AdminListTableToolbar />
        <Suspense key={`${page}-${status}`} fallback={<SubscriptionsTableSkeleton />}>
          <BillingContent page={page} status={status} />
        </Suspense>
      </Card>
    </PageContainer>
  );
}
