import { Suspense } from "react";

import { SettingsDangerTab } from "@components/features/settings/danger/settings-danger-tab";
import { SettingsDangerTabSkeleton } from "@components/features/settings/danger/settings-danger-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getSettingsAccessContext } from "@modules/settings/server/getSettingsAccessContext";

async function DangerContent({ slug }: { slug: string }) {
  const { workspace, capabilities } = await getSettingsAccessContext(slug);
  return <SettingsDangerTab workspace={workspace} capabilities={capabilities} />;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceSettings", slug });
}

export default async function SettingsDangerZonePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<SettingsDangerTabSkeleton />}>
      <DangerContent slug={slug} />
    </Suspense>
  );
}
