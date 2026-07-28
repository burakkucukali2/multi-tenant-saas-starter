import { Suspense } from "react";

import {
  AdminListTableToolbar,
  AdminPagination,
  AdminPanelTitleGroup,
  AdminSearch,
  UsersTable,
  UsersTableSkeleton,
} from "@components/features/admin";
import { UsersFilter } from "@components/features/admin/users-table/users-filter";
import { Card, CardContent } from "@components/ui/card";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminUsersData } from "@modules/admin/server/getAdminUsersData";
import { getTranslations } from "next-intl/server";

const PAGE_SIZE = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminUsers" });
}

interface AdminUsersPageProps {
  searchParams: Promise<{ search?: string; page?: string; filter?: string; deleted?: string }>;
}

interface UsersContentProps {
  page: number;
  search: string | undefined;
  adminsOnly: boolean;
  includeDeleted: boolean;
}

async function UsersContent({ page, search, adminsOnly, includeDeleted }: UsersContentProps) {
  const { users, total } = await getAdminUsersData({ page, search, adminsOnly, includeDeleted });

  return (
    <>
      <CardContent className="p-0">
        <UsersTable users={users} />
      </CardContent>
      <AdminPagination total={total} pageSize={PAGE_SIZE} currentPage={page} />
    </>
  );
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const t = await getTranslations("admin.users");
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const search = params.search;
  const adminsOnly = params.filter === "admins";
  const includeDeleted = params.deleted === "1";

  return (
    <PageContainer>
      <div className="mb-4 flex flex-col gap-3">
        <AdminPanelTitleGroup title={t("title")} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:max-w-sm">
            <Suspense>
              <AdminSearch placeholder={t("searchPlaceholder")} />
            </Suspense>
          </div>
          <Suspense>
            <UsersFilter adminsOnly={adminsOnly} includeDeleted={includeDeleted} />
          </Suspense>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <AdminListTableToolbar />
        <Suspense
          key={`${page}-${search}-${adminsOnly}-${includeDeleted}`}
          fallback={<UsersTableSkeleton />}
        >
          <UsersContent
            page={page}
            search={search}
            adminsOnly={adminsOnly}
            includeDeleted={includeDeleted}
          />
        </Suspense>
      </Card>
    </PageContainer>
  );
}
