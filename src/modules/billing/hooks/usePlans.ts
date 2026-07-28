"use client";

import { useCheckout } from "@modules/billing/hooks/useCheckout";
import { usePricingData } from "@modules/billing/hooks/usePricingData";
import { useSubscription } from "@modules/billing/hooks/useSubscription";
import { useSubscriptionPolling } from "@modules/billing/hooks/useSubscriptionPolling";
import type { Plan, Subscription } from "@modules/billing/types";

export type { AppliedPromo } from "@modules/billing/hooks/useCheckout";

interface UsePlansOptions {
  workspaceId: string;
  initialPlans: Plan[];
  initialSubscription: Subscription | null;
  initialYearlyDiscountPercentage: number | null;
  checkoutSuccess: boolean;
  billingInterval?: "month" | "year";
  canManage?: boolean;
}

export function usePlans({
  workspaceId,
  initialPlans,
  initialSubscription,
  initialYearlyDiscountPercentage,
  checkoutSuccess,
  billingInterval = "month",
  canManage = true,
}: UsePlansOptions) {
  const { plans, yearlyDiscountPercentage, hasYearlyDiscount } = usePricingData({
    initialData: { plans: initialPlans, yearlyDiscountPercentage: initialYearlyDiscountPercentage },
    enabled: canManage,
  });

  const initialIsUpgradePending = initialSubscription?.status === "upgrade_pending";
  const shouldRefreshSubscription = canManage && (checkoutSuccess || initialIsUpgradePending);

  const activeSubscription = useSubscription({
    workspaceId,
    initialData: initialSubscription,
    expectFreshData: shouldRefreshSubscription,
    enabled: canManage,
  });

  const hasActiveSubscription = activeSubscription !== null;
  const isSubscriptionSettled =
    activeSubscription === null ||
    activeSubscription.status === "active" ||
    activeSubscription.status === "trialing";

  const isUpgradePending = activeSubscription?.status === "upgrade_pending";

  const pollForNewSubscription = canManage && checkoutSuccess && !hasActiveSubscription;
  const pollForUpgradeActivation = canManage && isUpgradePending && !isSubscriptionSettled;
  const pollingEnabled = pollForNewSubscription || pollForUpgradeActivation;

  const { pollingTimedOut } = useSubscriptionPolling({
    enabled: pollingEnabled,
    workspaceId,
    isSettled: checkoutSuccess ? hasActiveSubscription : isSubscriptionSettled,
  });

  const checkout = useCheckout({ workspaceId, billingInterval });

  const upgradeActivated =
    canManage && initialIsUpgradePending && isSubscriptionSettled && hasActiveSubscription;

  return {
    plans,
    yearlyDiscountPercentage,
    hasYearlyDiscount,
    activeSubscription,
    hasActiveSubscription,
    isPolling: (pollForNewSubscription || pollForUpgradeActivation) && !pollingTimedOut,
    pollingTimedOut,
    upgradeActivated,
    ...checkout,
  };
}
