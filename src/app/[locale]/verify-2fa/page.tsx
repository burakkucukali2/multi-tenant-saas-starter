import { TwoFactorVerifyForm } from "@components/features/auth/two-factor-verify-form";
import { AuthHeader } from "@components/layout/auth/auth-header";
import { AuthLayout } from "@components/layout/auth/auth-layout";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getTranslations } from "next-intl/server";

type Verify2FAPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Verify2FAPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "verify2fa" });
}

export default async function Verify2FAPage() {
  const t = await getTranslations("auth.mfa");

  return (
    <AuthLayout maxWidth="sm">
      <AuthHeader title={t("verifyTitle")} subtitle={t("verifySubtitle")} />
      <TwoFactorVerifyForm />
    </AuthLayout>
  );
}
