import { Suspense } from "react";

import { SettingsGeneralTabSkeleton } from "@components/features/settings/general/settings-general-tab-skeleton";
import { SettingsGeneralTab } from "@components/features/settings/general/settings-general-tab";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getSettingsAccessContext } from "@modules/settings/server/getSettingsAccessContext";

async function GeneralContent({ slug }: { slug: string }) {
  const { workspace } = await getSettingsAccessContext(slug);
  return <SettingsGeneralTab workspace={workspace} />;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceSettings", slug });
}

export default async function SettingsGeneralPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<SettingsGeneralTabSkeleton />}>
      <GeneralContent slug={slug} />
    </Suspense>
  );
}
