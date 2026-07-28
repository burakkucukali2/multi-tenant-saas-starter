import { PricingGridClient } from "@components/landing/pricing/pricing-grid-client";
import { getPublicPricingDataAction } from "@modules/billing/billing.actions";
import { getTranslations } from "next-intl/server";

export async function PricingSection() {
  const [t, initialData] = await Promise.all([
    getTranslations("pricing"),
    getPublicPricingDataAction(),
  ]);

  return (
    <section id="pricing" className="relative py-24 sm:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-125 w-200 rounded-full bg-primary/4 blur-3xl" />
      </div>

      <div className="mx-auto max-w-container px-4 sm:px-6">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="size-1.5 rounded-full bg-primary" />
            {t("badge")}
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {t("sectionTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground leading-relaxed">
            {t("sectionDescription")}
          </p>
        </div>

        <PricingGridClient initialData={initialData} />
      </div>
    </section>
  );
}
