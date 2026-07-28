import { Footer } from "@components/landing/footer";
import { LandingLayout } from "@components/landing/layout";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getLegalDocumentAction } from "@modules/legal/legal.actions";
import { getLocale, getTranslations } from "next-intl/server";

type PrivacyPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PrivacyPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "privacy" });
}

export default async function PrivacyPage() {
  const t = await getTranslations("legal");
  const locale = await getLocale();
  const doc = await getLegalDocumentAction("privacy", locale);

  return (
    <LandingLayout>
      <div className="mx-auto w-full max-w-3xl px-6 py-16">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">{t("privacy.title")}</h1>
        {doc ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {doc.content}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{t("privacy.fallback")}</p>
        )}
      </div>
      <Footer />
    </LandingLayout>
  );
}
