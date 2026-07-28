"use client";

import { useState } from "react";

import { usePlans } from "@modules/billing/hooks/usePlans";
import { usePlanActions } from "@modules/billing/hooks/usePlanActions";
import type { BillingData } from "@modules/billing/types";

interface UseBillingTabDataOptions {
  workspaceId: string;
  workspaceSlug: string;
  billing: BillingData;
  checkoutSuccess: boolean;
  canManage: boolean;
}

export function useBillingTabData({
  workspaceId,
  workspaceSlug,
  billing,
  checkoutSuccess,
  canManage,
}: UseBillingTabDataOptions) {
  const [billingInterval, setBillingInterval] = useState<"month" | "year">("month");

  const plansData = usePlans({
    workspaceId,
    initialPlans: billing.plans,
    initialSubscription: billing.activeSubscription,
    initialYearlyDiscountPercentage: billing.yearlyDiscountPercentage,
    checkoutSuccess,
    billingInterval,
    canManage,
  });

  const planActions = usePlanActions({
    workspaceId,
    workspaceSlug,
    activeSubscription: plansData.activeSubscription,
    plans: plansData.plans,
    billingInterval,
  });

  return { billingInterval, setBillingInterval, plansData, planActions };
}
