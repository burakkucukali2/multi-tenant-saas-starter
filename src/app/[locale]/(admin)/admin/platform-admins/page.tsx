import { Suspense } from "react";

import {
  AdminListTableToolbar,
  AdminPagination,
  AdminPanelTitleGroup,
  AdminSearch,
} from "@components/features/admin";
import { PlatformAdminRoleFilter } from "@components/features/admin/platform-admins/platform-admin-role-filter";
import { PlatformAdminsClient } from "@components/features/admin/platform-admins/platform-admins-client";
import { PlatformAdminsTableSkeleton } from "@components/features/admin/platform-admins/platform-admins-skeleton";
import { Card, CardContent } from "@components/ui/card";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getPlatformAdminsData } from "@modules/platform-admins/server/getPlatformAdminsData";
import { getTranslations } from "next-intl/server";

const PAGE_SIZE = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminPlatformAdmins" });
}

interface PlatformAdminsContentProps {
  page: number;
  search?: string;
  roleFilter?: string;
}

async function PlatformAdminsContent({
  page,
  search,
  roleFilter,
}: PlatformAdminsContentProps) {
  const { admins, total, invites, role: callerRole, capabilities } =
    await getPlatformAdminsData({
      page,
      search,
      role: roleFilter,
    });

  return (
    <>
      <CardContent className="p-0">
        <PlatformAdminsClient
          admins={admins}
          invites={invites}
          callerRole={callerRole}
          capabilities={capabilities}
        />
      </CardContent>
      <AdminPagination total={total} pageSize={PAGE_SIZE} currentPage={page} />
    </>
  );
}

export default async function PlatformAdminsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string; role?: string }>;
}) {
  const t = await getTranslations("admin.platformAdmins");
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const search = params.search;
  const roleFilter = params.role;

  return (
    <PageContainer>
      <div className="mb-4 flex flex-col gap-3">
        <AdminPanelTitleGroup title={t("title")} subtitle={t("description")} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-full flex-col gap-3 sm:max-w-sm">
            <Suspense>
              <AdminSearch placeholder={t("searchPlaceholder")} />
            </Suspense>
          </div>
          <Suspense>
            <PlatformAdminRoleFilter />
          </Suspense>
        </div>
      </div>
      <Card className="overflow-hidden p-0">
        <AdminListTableToolbar />
        <Suspense
          key={`${page}-${search}-${roleFilter}`}
          fallback={<PlatformAdminsTableSkeleton />}
        >
          <PlatformAdminsContent page={page} search={search} roleFilter={roleFilter} />
        </Suspense>
      </Card>
    </PageContainer>
  );
}
