"use client";

import { useCallback, useState } from "react";

type UsePlanGridStateOptions = {
  billingInterval?: "month" | "year";
  setBillingInterval?: (value: "month" | "year") => void;
  yearlyDiscountPercentage: number | null;
  hasYearlyDiscount?: boolean;
};

export function usePlanGridState({
  billingInterval: controlledInterval,
  setBillingInterval: controlledSetInterval,
  yearlyDiscountPercentage,
  hasYearlyDiscount: hasYearlyDiscountProp,
}: UsePlanGridStateOptions) {
  const [internalInterval, setInternalInterval] = useState<"month" | "year">("month");

  const setInternalBillingInterval = useCallback((value: "month" | "year") => {
    setInternalInterval(value);
  }, []);

  const billingInterval = controlledInterval ?? internalInterval;
  const setBillingInterval = controlledSetInterval ?? setInternalBillingInterval;

  const hasYearlyDiscount =
    hasYearlyDiscountProp ??
    (typeof yearlyDiscountPercentage === "number" && yearlyDiscountPercentage > 0);

  return { billingInterval, setBillingInterval, hasYearlyDiscount };
}

type IsCurrentPlanInput = {
  planId: string;
  activePlanId?: string | null;
  billingInterval: "month" | "year";
  activeBillingInterval?: "month" | "year" | null;
  matchBillingInterval: boolean;
};

export function isCurrentPlan({
  planId,
  activePlanId,
  billingInterval,
  activeBillingInterval,
  matchBillingInterval,
}: IsCurrentPlanInput): boolean | undefined {
  if (activePlanId === undefined) {
    return undefined;
  }
  if (activePlanId === null || planId !== activePlanId) {
    return false;
  }
  if (!matchBillingInterval) {
    return true;
  }
  return billingInterval === (activeBillingInterval ?? "month");
}
