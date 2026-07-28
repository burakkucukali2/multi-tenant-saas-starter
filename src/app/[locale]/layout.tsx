import { AuthProvider } from "@/src/auth/auth-provider";
import { AnalyticsProvider } from "@/src/app/[locale]/providers/analytics-provider";
import { QueryProvider } from "@/src/app/[locale]/providers/query-provider";
import { AuthProfileBootstrapGate } from "@components/auth/auth-profile-bootstrap-gate";
import { ThemeProvider } from "@components/providers/theme-provider";
import { FloatingTopBar } from "@components/shared/floating-top-bar";
import { NavigationProgress } from "@components/ui/navigation-progress";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import { routing } from "@/i18n/routing";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    description: t("description"),
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "tr" | "ru" | "de")) {
    notFound();
  }

  const messages = await getMessages({ locale });

  return (
    <ThemeProvider>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <QueryProvider>
          <AuthProvider>
            <AuthProfileBootstrapGate />
            <AnalyticsProvider>
              <NavigationProgress />
              <FloatingTopBar />
              {children}
            </AnalyticsProvider>
          </AuthProvider>
        </QueryProvider>
      </NextIntlClientProvider>
      <Toaster richColors position="bottom-right" />
    </ThemeProvider>
  );
}
