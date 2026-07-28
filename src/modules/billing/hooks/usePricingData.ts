"use client";

import { fetchPlans, type PlansResponse } from "@modules/billing/utils/billingApi";
import { useQuery } from "@tanstack/react-query";

interface UsePricingDataOptions {
  initialData?: PlansResponse;
  enabled?: boolean;
}

export function usePricingData(options: UsePricingDataOptions = {}) {
  const { data } = useQuery({
    queryKey: ["plans"],
    queryFn: fetchPlans,
    initialData: options.initialData,
    staleTime: 5 * 60 * 1000,
    enabled: options.enabled ?? true,
    placeholderData: (previousData) => previousData ?? options.initialData,
  });

  const merged = data ?? options.initialData;

  return {
    plans: merged?.plans ?? [],
    yearlyDiscountPercentage: merged?.yearlyDiscountPercentage ?? null,
    hasYearlyDiscount:
      typeof merged?.yearlyDiscountPercentage === "number" &&
      merged.yearlyDiscountPercentage > 0,
  };
}
