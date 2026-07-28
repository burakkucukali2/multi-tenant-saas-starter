"use client";

import { useCallback, useMemo } from "react";

import { MarketingPlanCard } from "@components/pricing/components/marketing-plan-card";
import { usePlanCardLabels } from "@components/pricing/hooks/use-plan-card-labels";
import { usePlanGridState } from "@components/pricing/hooks/use-plan-grid-state";
import { PlanGridView } from "@components/pricing/views/plan-grid-view";
import type { Plan } from "@modules/billing/types";

type MarketingPlanGridContainerProps = {
  plans: Plan[];
  yearlyDiscountPercentage: number | null;
};

export function MarketingPlanGridContainer({
  plans,
  yearlyDiscountPercentage,
}: MarketingPlanGridContainerProps) {
  const { billingInterval, setBillingInterval, hasYearlyDiscount } = usePlanGridState({
    yearlyDiscountPercentage,
  });
  const { pricingLabels, ctaLabels } = usePlanCardLabels();

  const planCards = useMemo(
    () =>
      plans.map((plan) => (
        <MarketingPlanCard
          key={plan.id}
          plan={plan}
          billingInterval={billingInterval}
          yearlyDiscountPercentage={yearlyDiscountPercentage}
          pricingLabels={pricingLabels}
          ctaLabels={ctaLabels}
          isHighlighted={plan.slug === "pro"}
          isEnterprise={plan.slug === "enterprise"}
        />
      )),
    [plans, billingInterval, yearlyDiscountPercentage, pricingLabels, ctaLabels]
  );

  const handleBillingIntervalChange = useCallback(
    (value: "month" | "year") => setBillingInterval(value),
    [setBillingInterval]
  );

  if (plans.length === 0) return null;

  return (
    <PlanGridView
      billingInterval={billingInterval}
      setBillingInterval={handleBillingIntervalChange}
      yearlyDiscountPercentage={yearlyDiscountPercentage}
      hasYearlyDiscount={hasYearlyDiscount}
      pricingToggleIdPrefix="marketing-pricing-plan-grid"
    >
      {planCards}
    </PlanGridView>
  );
}
