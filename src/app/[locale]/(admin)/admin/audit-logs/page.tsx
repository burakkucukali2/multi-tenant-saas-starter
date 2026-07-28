import { Suspense } from "react";

import {
  AdminListTableToolbar,
  AdminPagination,
  AdminPanelTitleGroup,
  AuditFilter,
  AuditLogsTable,
  AuditLogsTableSkeleton,
} from "@components/features/admin";
import { Card, CardContent } from "@components/ui/card";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminAuditLogsData } from "@modules/admin/server/getAdminAuditLogsData";
import { getTranslations } from "next-intl/server";

const PAGE_SIZE = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminAuditLogs" });
}

interface AuditLogsPageProps {
  searchParams: Promise<{ page?: string; action?: string; targetType?: string }>;
}

interface AuditLogsContentProps {
  page: number;
  action: string | undefined;
  targetType: string | undefined;
}

async function AuditLogsContent({ page, action, targetType }: AuditLogsContentProps) {
  const { logs, total } = await getAdminAuditLogsData({ page, action, targetType });

  return (
    <>
      <CardContent className="p-0">
        <AuditLogsTable logs={logs} />
      </CardContent>
      <AdminPagination total={total} pageSize={PAGE_SIZE} currentPage={page} />
    </>
  );
}

export default async function AuditLogsPage({ searchParams }: AuditLogsPageProps) {
  const t = await getTranslations("admin.auditLog");
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const action = params.action;
  const targetType = params.targetType;

  return (
    <PageContainer>
      <div className="mb-4 flex flex-col gap-4">
        <AdminPanelTitleGroup title={t("title")} />
        <AuditFilter />
      </div>

      <Card className="overflow-hidden p-0">
        <AdminListTableToolbar />
        <Suspense key={`${page}-${action}-${targetType}`} fallback={<AuditLogsTableSkeleton />}>
          <AuditLogsContent page={page} action={action} targetType={targetType} />
        </Suspense>
      </Card>
    </PageContainer>
  );
}
