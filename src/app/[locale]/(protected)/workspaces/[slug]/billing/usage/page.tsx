import { Suspense } from "react";

import { SettingsUsageTab } from "@components/features/settings/usage/settings-usage-tab";
import { SettingsUsageTabSkeleton } from "@components/features/settings/usage/settings-usage-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getSettingsData } from "@modules/workspace/server/getSettingsData";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceSettings", slug });
}

async function UsageContent({ slug }: { slug: string }) {
  const data = await getSettingsData(slug);
  return <SettingsUsageTab {...data} />;
}

export default async function BillingUsagePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense fallback={<SettingsUsageTabSkeleton />}>
      <UsageContent slug={slug} />
    </Suspense>
  );
}
