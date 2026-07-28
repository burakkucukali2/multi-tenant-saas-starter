"use client";

import { usePricingData } from "@modules/billing/hooks/usePricingData";

export function useLandingPlans() {
  const { plans, yearlyDiscountPercentage } = usePricingData();

  return { plans, yearlyDiscountPercentage };
}
