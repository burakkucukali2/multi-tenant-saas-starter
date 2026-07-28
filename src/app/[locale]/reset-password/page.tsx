import { ResetPasswordForm } from "@components/features/auth/reset-password-form";
import { ResetPasswordInvalid } from "@components/features/auth/reset-password-invalid";
import { AuthCard } from "@components/layout/auth/auth-card";
import { AuthHeader } from "@components/layout/auth/auth-header";
import { AuthLayout } from "@components/layout/auth/auth-layout";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { validatePasswordResetTokenAction } from "@modules/password-reset/password-reset.actions";
import { getTranslations } from "next-intl/server";

type ResetPasswordPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
};

export async function generateMetadata({ params }: ResetPasswordPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "resetPassword" });
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const t = await getTranslations("auth.resetPassword");
  const { token } = await searchParams;

  if (!token) {
    return (
      <AuthLayout>
        <AuthHeader title={t("title")} subtitle={t("subtitle")} />
        <AuthCard>
          <ResetPasswordInvalid reason="missing" />
        </AuthCard>
      </AuthLayout>
    );
  }

  const validation = await validatePasswordResetTokenAction(token);

  return (
    <AuthLayout>
      <AuthHeader title={t("title")} subtitle={t("subtitle")} />
      <AuthCard>
        {validation.valid ? (
          <ResetPasswordForm initialToken={token} />
        ) : (
          <ResetPasswordInvalid reason={validation.reason} />
        )}
      </AuthCard>
    </AuthLayout>
  );
}
