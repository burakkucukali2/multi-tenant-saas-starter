import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { LoginCard } from "@components/features/auth/login-card";
import { LoginPageContent } from "@components/features/auth/login-page-content";
import { AuthHeader } from "@components/layout/auth/auth-header";
import { AuthLayout } from "@components/layout/auth/auth-layout";
import { getTranslations } from "next-intl/server";

type LoginPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: LoginPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "login" });
}

export default async function LoginPage() {
  const t = await getTranslations("auth.login");

  return (
    <AuthLayout maxWidth="sm">
      <AuthHeader title={t("title")} subtitle={t("subtitle")} />
      <LoginPageContent>
        <LoginCard />
      </LoginPageContent>
    </AuthLayout>
  );
}
