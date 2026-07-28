import { Suspense } from "react";

import { SettingsPaymentMethodsTab } from "@components/features/settings/payment-methods/settings-payment-methods-tab";
import { SettingsPaymentMethodsTabSkeleton } from "@components/features/settings/payment-methods/settings-payment-methods-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getSettingsData } from "@modules/workspace/server/getSettingsData";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspacePaymentMethods", slug });
}

async function PaymentMethodsContent({ slug }: { slug: string }) {
  const data = await getSettingsData(slug);
  return <SettingsPaymentMethodsTab {...data} />;
}

export default async function BillingPaymentMethodsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense fallback={<SettingsPaymentMethodsTabSkeleton />}>
      <PaymentMethodsContent slug={slug} />
    </Suspense>
  );
}
