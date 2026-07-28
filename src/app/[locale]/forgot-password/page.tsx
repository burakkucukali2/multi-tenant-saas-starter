import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { ForgotPasswordForm } from "@components/features/auth/forgot-password-form";
import { AuthCard } from "@components/layout/auth/auth-card";
import { AuthHeader } from "@components/layout/auth/auth-header";
import { AuthLayout } from "@components/layout/auth/auth-layout";
import { getTranslations } from "next-intl/server";

type ForgotPasswordPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ForgotPasswordPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "forgotPassword" });
}

export default async function ForgotPasswordPage() {
  const t = await getTranslations("auth.forgotPassword");

  return (
    <AuthLayout>
      <AuthHeader title={t("title")} subtitle={t("subtitle")} />
      <AuthCard>
        <ForgotPasswordForm />
      </AuthCard>
    </AuthLayout>
  );
}
