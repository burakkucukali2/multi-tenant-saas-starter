import { Footer } from "@components/landing/footer";
import { LandingLayout } from "@components/landing/layout";
import { buildLocalizedPageMetadata } from "@lib/i18n/localized-metadata";
import { getLegalDocumentAction } from "@modules/legal/legal.actions";
import { getLocale, getTranslations } from "next-intl/server";

type TermsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: TermsPageProps) {
  const { locale } = await params;
  return buildLocalizedPageMetadata({ locale, page: "terms" });
}

export default async function TermsPage() {
  const t = await getTranslations("legal");
  const locale = await getLocale();
  const doc = await getLegalDocumentAction("terms", locale);

  return (
    <LandingLayout>
      <div className="mx-auto w-full max-w-3xl px-6 py-16">
        <h1 className="mb-8 text-3xl font-bold tracking-tight">{t("terms.title")}</h1>
        {doc ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {doc.content}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{t("terms.fallback")}</p>
        )}
      </div>
      <Footer />
    </LandingLayout>
  );
}
