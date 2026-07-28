import { Suspense } from "react";

import {
  AdminListTableToolbar,
  AdminPagination,
  AdminPanelTitleGroup,
  AdminSearch,
  WorkspacesTable,
  WorkspacesTableSkeleton,
} from "@components/features/admin";
import { Card, CardContent } from "@components/ui/card";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminWorkspacesData } from "@modules/admin/server/getAdminWorkspacesData";
import { getTranslations } from "next-intl/server";

const PAGE_SIZE = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminWorkspaces" });
}

interface AdminWorkspacesPageProps {
  searchParams: Promise<{ search?: string; page?: string }>;
}

interface WorkspacesContentProps {
  page: number;
  search: string | undefined;
}

async function WorkspacesContent({ page, search }: WorkspacesContentProps) {
  const { workspaces, total } = await getAdminWorkspacesData({ page, search });

  return (
    <>
      <CardContent className="p-0">
        <WorkspacesTable workspaces={workspaces} />
      </CardContent>
      <AdminPagination total={total} pageSize={PAGE_SIZE} currentPage={page} />
    </>
  );
}

export default async function AdminWorkspacesPage({ searchParams }: AdminWorkspacesPageProps) {
  const t = await getTranslations("admin.workspaces");
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const search = params.search;

  return (
    <PageContainer>
      <div className="mb-4 flex flex-col gap-3">
        <AdminPanelTitleGroup title={t("title")} />
        <div className="w-full sm:max-w-sm">
          <Suspense>
            <AdminSearch placeholder={t("searchPlaceholder")} />
          </Suspense>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <AdminListTableToolbar />
        <Suspense key={`${page}-${search}`} fallback={<WorkspacesTableSkeleton />}>
          <WorkspacesContent page={page} search={search} />
        </Suspense>
      </Card>
    </PageContainer>
  );
}
