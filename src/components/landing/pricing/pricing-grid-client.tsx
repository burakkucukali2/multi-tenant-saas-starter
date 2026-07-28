"use client";

import { MarketingPlanGridContainer } from "@components/pricing/containers/marketing-plan-grid-container";
import type { PlansResponse } from "@modules/billing/utils/billingApi";

type PricingGridClientProps = {
  initialData: PlansResponse;
};

export function PricingGridClient({ initialData }: PricingGridClientProps) {
  return (
    <MarketingPlanGridContainer
      plans={initialData.plans}
      yearlyDiscountPercentage={initialData.yearlyDiscountPercentage}
    />
  );
}
