import { Suspense } from "react";

import { AdminPanelTitleGroup } from "@components/features/admin";
import { AdminPromoCodesSkeleton } from "@components/features/admin/promo-codes/admin-promo-codes-skeleton";
import { AdminPromoCodesClient } from "@components/features/admin/promo-codes/admin-promo-codes-client";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminPromoCodesData } from "@modules/admin/server/getAdminPromoCodesData";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminPromoCodes" });
}

async function PromoCodesContent() {
  const data = await getAdminPromoCodesData();

  return <AdminPromoCodesClient initialData={data} />;
}

export default async function AdminPromoCodesPage() {
  const t = await getTranslations("admin.promoCodes");

  return (
    <PageContainer>
      <AdminPanelTitleGroup title={t("title")} />
      <Suspense fallback={<AdminPromoCodesSkeleton />}>
        <PromoCodesContent />
      </Suspense>
    </PageContainer>
  );
}
