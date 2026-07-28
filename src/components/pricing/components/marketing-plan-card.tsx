"use client";

import { memo, useMemo } from "react";

import { buildPlanCardViewModel } from "@components/pricing/builders/build-plan-card-view-model";
import { PlanCard } from "@components/pricing/components/plan-card/plan-card";
import { useMarketingPlanCta } from "@components/pricing/hooks/use-marketing-plan-cta";
import type { PlanCardViewModel } from "@components/pricing/types";
import type { CTALabelKey } from "@components/pricing/builders/cta-state";
import type { Plan } from "@modules/billing/types";
import { useLocale } from "next-intl";

type PricingLabels = {
  customPrice: string;
  yearlyNote: (total: string, discountPct: number) => string;
};

type CtaLabels = Record<CTALabelKey, string>;

type MarketingPlanCardProps = {
  plan: Plan;
  billingInterval: "month" | "year";
  yearlyDiscountPercentage: number | null;
  pricingLabels: PricingLabels;
  ctaLabels: CtaLabels;
  isHighlighted: boolean;
  isEnterprise: boolean;
};

export const MarketingPlanCard = memo(function MarketingPlanCard({
  plan,
  billingInterval,
  yearlyDiscountPercentage,
  pricingLabels,
  ctaLabels,
  isHighlighted,
  isEnterprise,
}: MarketingPlanCardProps) {
  const locale = useLocale();
  const onCtaClick = useMarketingPlanCta(plan, isEnterprise);

  const model = useMemo(
    (): PlanCardViewModel =>
      buildPlanCardViewModel({
        plan,
        locale,
        billingInterval,
        yearlyDiscountPercentage,
        appliedPromo: null,
        pricingLabels,
        ctaLabels,
        isHighlighted,
        isCurrent: undefined,
        isSettings: false,
        onCtaClick,
      }),
    [
      plan,
      locale,
      billingInterval,
      yearlyDiscountPercentage,
      pricingLabels,
      ctaLabels,
      isHighlighted,
      onCtaClick,
    ]
  );

  return <PlanCard model={model} />;
});
