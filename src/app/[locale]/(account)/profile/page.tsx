import { Suspense } from "react";

import { SettingsProfileTab } from "@components/features/settings/profile/settings-profile-tab";
import { SettingsProfileTabSkeleton } from "@components/features/settings/profile/settings-profile-tab-skeleton";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { createRequestContext } from "@lib/server/context";
import { getProfileById } from "@modules/auth/auth.service";
import { getTwoFactorStatusService } from "@modules/otp/otp.service";
import type { SettingsData } from "@modules/settings/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "profile" });
}

async function ProfileContent() {
  const ctx = await createRequestContext();
  const { user, supabase } = ctx;

  const [profile, twoFactorEnabled] = await Promise.all([
    getProfileById(supabase, user.id),
    getTwoFactorStatusService(supabase, user.id),
  ]);

  const data = {
    currentUserFullName: profile?.full_name ?? null,
    currentUserEmail: user.email,
    hasPasswordProvider: user.identities?.some((i) => i.provider === "email") ?? false,
    twoFactorEnabled,
  } as unknown as SettingsData;

  return <SettingsProfileTab {...data} />;
}

export default function ProfilePage() {
  return (
    <div className="flex min-h-screen flex-col mt-10">
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
        <Suspense fallback={<SettingsProfileTabSkeleton />}>
          <ProfileContent />
        </Suspense>
      </div>
    </div>
  );
}
