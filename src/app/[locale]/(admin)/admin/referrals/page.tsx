import { Suspense } from "react";

import { AdminPanelTitleGroup } from "@components/features/admin";
import { AdminReferralsSkeleton } from "@components/features/admin/referrals/admin-referrals-skeleton";
import { AdminReferralsClient } from "@components/features/admin/referrals/admin-referrals-client";
import { PageContainer } from "@components/ui/page-container";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getAdminReferralsData } from "@modules/admin/server/getAdminReferralsData";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "adminReferrals" });
}

async function ReferralsContent() {
  const { referrals, promoStats, influencerStats } = await getAdminReferralsData();

  return (
    <AdminReferralsClient
      initialReferrals={referrals}
      initialPromoStats={promoStats}
      initialInfluencerStats={influencerStats}
    />
  );
}

export default async function AdminReferralsPage() {
  const t = await getTranslations("admin.referrals");

  return (
    <PageContainer>
      <AdminPanelTitleGroup title={t("title")} />
      <Suspense fallback={<AdminReferralsSkeleton />}>
        <ReferralsContent />
      </Suspense>
    </PageContainer>
  );
}
