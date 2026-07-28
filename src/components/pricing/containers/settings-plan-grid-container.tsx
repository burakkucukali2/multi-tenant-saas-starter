"use client";

import type { AppliedPromo, Plan, Subscription } from "@modules/billing/types";

import { usePlanGridState } from "@components/pricing/hooks/use-plan-grid-state";
import { useSettingsPlanCards } from "@components/pricing/hooks/use-settings-plan-cards";
import { PlanGridView } from "@components/pricing/views/plan-grid-view";

type SettingsPlanGridContainerProps = {
  plans: Plan[];
  yearlyDiscountPercentage: number | null;
  hasYearlyDiscount?: boolean;
  billingInterval?: "month" | "year";
  setBillingInterval?: (value: "month" | "year") => void;
  activeSubscription: Subscription | null;
  loadingPlanId: string | null;
  appliedPromo: AppliedPromo | null;
  canUpgrade: boolean;
  startCheckout: (planId: string) => void;
  isUpgrade: (plan: Plan) => boolean;
  isDowngrade: (plan: Plan) => boolean;
  downgradeBlockedTitle?: string | null;
};

export function SettingsPlanGridContainer({
  plans,
  yearlyDiscountPercentage,
  hasYearlyDiscount,
  billingInterval: controlledInterval,
  setBillingInterval: controlledSetInterval,
  activeSubscription,
  loadingPlanId,
  appliedPromo,
  canUpgrade,
  startCheckout,
  isUpgrade,
  isDowngrade,
  downgradeBlockedTitle,
}: SettingsPlanGridContainerProps) {
  const { billingInterval, setBillingInterval, hasYearlyDiscount: resolvedHasYearlyDiscount } =
    usePlanGridState({
      billingInterval: controlledInterval,
      setBillingInterval: controlledSetInterval,
      yearlyDiscountPercentage,
      hasYearlyDiscount,
    });

  const cards = useSettingsPlanCards({
    plans,
    billingInterval,
    yearlyDiscountPercentage,
    appliedPromo,
    activeSubscription,
    loadingPlanId,
    canUpgrade,
    startCheckout,
    isUpgrade,
    isDowngrade,
    downgradeBlockedTitle,
  });

  return (
    <PlanGridView
      cards={cards}
      billingInterval={billingInterval}
      setBillingInterval={setBillingInterval}
      yearlyDiscountPercentage={yearlyDiscountPercentage}
      hasYearlyDiscount={resolvedHasYearlyDiscount}
      pricingToggleIdPrefix="settings-billing-plan-grid"
    />
  );
}
