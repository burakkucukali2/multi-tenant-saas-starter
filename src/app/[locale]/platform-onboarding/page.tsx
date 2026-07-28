import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { PlatformOnboardingForm } from "@components/features/onboarding/platform-onboarding-form";
import { AuthCard } from "@components/layout/auth/auth-card";
import { AuthHeader } from "@components/layout/auth/auth-header";
import { AuthLayout } from "@components/layout/auth/auth-layout";
import { getTranslations } from "next-intl/server";

type PlatformOnboardingPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PlatformOnboardingPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "platformOnboarding" });
}

export default async function PlatformOnboardingPage() {
  const t = await getTranslations("auth.platformOnboarding");

  return (
    <AuthLayout maxWidth="md">
      <AuthHeader title={t("title")} subtitle={t("subtitle")} />
      <AuthCard>
        <PlatformOnboardingForm />
      </AuthCard>
    </AuthLayout>
  );
}
