import { Suspense } from "react";

import { AdminPanelTitleGroup, AdminPlansSkeleton } from "@components/features/admin";
import { AdminPlansClient } from "@components/features/admin/plans-table/admin-plans-client";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminPlansData } from "@modules/admin/server/getAdminPlansData";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminPlans" });
}

async function PlansContent() {
  const data = await getAdminPlansData();

  return (
    <AdminPlansClient
      initialPlans={data.plans}
      initialBillingSettings={data.billingSettings}
      initialLocales={data.locales}
    />
  );
}

export default async function AdminPlansPage() {
  const t = await getTranslations("admin.plans");

  return (
    <PageContainer>
      <AdminPanelTitleGroup title={t("title")} />
      <Suspense fallback={<AdminPlansSkeleton />}>
        <PlansContent />
      </Suspense>
    </PageContainer>
  );
}
