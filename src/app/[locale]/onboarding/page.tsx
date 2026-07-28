import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { OnboardingForm } from "@components/features/onboarding/onboarding-form";
import { OnboardingSteps } from "@components/features/onboarding/onboarding-steps";
import { AuthCard } from "@components/layout/auth/auth-card";
import { AuthHeader } from "@components/layout/auth/auth-header";
import { AuthLayout } from "@components/layout/auth/auth-layout";
import { getTranslations } from "next-intl/server";

type OnboardingPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: OnboardingPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "onboarding" });
}

export default async function OnboardingPage() {
  const t = await getTranslations("auth.onboarding");

  return (
    <AuthLayout maxWidth="md">
      <AuthHeader title={t("title")} subtitle={t("subtitle")} />
      <OnboardingSteps total={3} completed={2} />
      <AuthCard>
        <OnboardingForm />
      </AuthCard>
      <p className="mt-4 text-center text-xs text-muted-foreground">{t("footerNote")}</p>
    </AuthLayout>
  );
}
