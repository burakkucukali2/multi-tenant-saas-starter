import { CTAActionButton } from "@components/landing/cta/cta-action-button";
import { useTranslations } from "next-intl";

export function CTASection() {
  const t = useTranslations("cta");

  return (
    <section className="py-16 sm:py-20 md:py-24">
      <div className="mx-auto max-w-container px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-foreground px-6 py-12 text-center sm:px-10 sm:py-14 md:px-16 md:py-16">
          <div className="bg-grid-invert pointer-events-none absolute inset-0 opacity-[0.04]" />

          <div className="relative">
            <h2 className="mx-auto max-w-xs text-balance text-2xl font-semibold tracking-tight text-background sm:max-w-md sm:text-3xl md:max-w-xl md:text-4xl">
              {t("title")}
            </h2>
            <p className="mx-auto mt-4 max-w-xs text-sm text-background/60 sm:max-w-sm sm:text-base md:max-w-md">
              {t("description")}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <CTAActionButton label={t("primaryAction")} href="/login" variant="primary" />
              <CTAActionButton label={t("secondaryAction")} href="#pricing" variant="secondary" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
