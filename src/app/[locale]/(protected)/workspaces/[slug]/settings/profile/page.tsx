import { Suspense } from "react";

import { SettingsProfileTab } from "@components/features/settings/profile/settings-profile-tab";
import { SettingsProfileTabSkeleton } from "@components/features/settings/profile/settings-profile-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getProfileSettingsData } from "@modules/workspace/server/getProfileSettingsData";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  return buildLocalizedPageMetadata({ locale, page: "workspaceSettings", slug });
}

async function ProfileContent({ slug }: { slug: string }) {
  const data = await getProfileSettingsData(slug);
  return <SettingsProfileTab {...data} />;
}

export default async function SettingsProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense fallback={<SettingsProfileTabSkeleton />}>
      <ProfileContent slug={slug} />
    </Suspense>
  );
}
