import { Suspense } from "react";

import { SettingsInvoicesTab } from "@components/features/settings/invoices/settings-invoices-tab";
import { SettingsInvoicesTabSkeleton } from "@components/features/settings/invoices/settings-invoices-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getSettingsData } from "@modules/workspace/server/getSettingsData";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceInvoices", slug });
}

async function InvoicesContent({ slug }: { slug: string }) {
  const data = await getSettingsData(slug);
  return <SettingsInvoicesTab {...data} />;
}

export default async function BillingInvoicesPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense fallback={<SettingsInvoicesTabSkeleton />}>
      <InvoicesContent slug={slug} />
    </Suspense>
  );
}
