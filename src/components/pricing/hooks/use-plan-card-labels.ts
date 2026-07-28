"use client";

import { useMemo } from "react";

import { useTranslations } from "next-intl";

import type { CTALabelKey } from "@components/pricing/builders/cta-state";

export function usePlanCardLabels() {
  const t = useTranslations("pricing");
  const tCta = useTranslations("pricing.cta");

  const pricingLabels = useMemo(
    () => ({
      customPrice: t("plans.enterprise.price"),
      yearlyNote: (total: string, discountPct: number) => t("yearlyNote", { total, discountPct }),
    }),
    [t]
  );

  const ctaLabels = useMemo(
    () =>
      ({
        currentPlan: tCta("currentPlan"),
        contactSales: tCta("contactSales"),
        getStarted: tCta("getStarted"),
        redirecting: tCta("redirecting"),
        upgrade: tCta("upgrade"),
        downgrade: tCta("downgrade"),
        downgradeScheduled: tCta("downgradeScheduled"),
      }) satisfies Record<CTALabelKey, string>,
    [tCta]
  );

  return { pricingLabels, ctaLabels };
}
