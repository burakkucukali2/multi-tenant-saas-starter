import { Suspense } from "react";

import { SettingsBillingTab } from "@components/features/settings/billing/settings-billing-tab";
import { SettingsBillingTabSkeleton } from "@components/features/settings/billing/settings-billing-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getBillingSubscriptionData } from "@modules/workspace/server/getBillingSubscriptionData";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceBilling", slug });
}

async function BillingContent({
  slug,
  checkoutSuccess,
}: {
  slug: string;
  checkoutSuccess: boolean;
}) {
  const data = await getBillingSubscriptionData(slug, checkoutSuccess);
  return <SettingsBillingTab {...data} />;
}

export default async function BillingSubscriptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ checkout?: string }>;
}) {
  const { slug } = await params;
  const { checkout } = await searchParams;
  const checkoutSuccess = checkout === "success";

  return (
    <Suspense fallback={<SettingsBillingTabSkeleton />}>
      <BillingContent slug={slug} checkoutSuccess={checkoutSuccess} />
    </Suspense>
  );
}
