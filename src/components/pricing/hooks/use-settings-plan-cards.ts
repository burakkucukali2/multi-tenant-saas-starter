"use client";

import { useMemo } from "react";

import { buildPlanCardViewModel } from "@components/pricing/builders/build-plan-card-view-model";
import { usePlanCardLabels } from "@components/pricing/hooks/use-plan-card-labels";
import { isCurrentPlan } from "@components/pricing/hooks/use-plan-grid-state";
import type { PlanCardViewModel } from "@components/pricing/types";
import { getContactSalesUrl } from "@lib/contact-sales-url";
import type { AppliedPromo, Plan, Subscription } from "@modules/billing/types";
import { useLocale } from "next-intl";

type UseSettingsPlanCardsOptions = {
  plans: Plan[];
  billingInterval: "month" | "year";
  yearlyDiscountPercentage: number | null;
  appliedPromo: AppliedPromo | null;
  activeSubscription: Subscription | null;
  loadingPlanId: string | null;
  canUpgrade: boolean;
  startCheckout: (planId: string) => void;
  isUpgrade: (plan: Plan) => boolean;
  isDowngrade: (plan: Plan) => boolean;
  downgradeBlockedTitle?: string | null;
};

export function useSettingsPlanCards({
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
  downgradeBlockedTitle = null,
}: UseSettingsPlanCardsOptions) {
  const locale = useLocale();
  const { pricingLabels, ctaLabels } = usePlanCardLabels();

  const activePlanId = activeSubscription?.plan_id ?? null;
  const activeBillingInterval = activeSubscription?.billing_interval ?? null;
  const downgradeActionsBlocked = !!activeSubscription?.scheduled_plan_id;

  return useMemo(
    () =>
      plans.map((plan) => {
        const isHighlighted = plan.slug === "pro";
        const isCurrent = isCurrentPlan({
          planId: plan.id,
          activePlanId,
          billingInterval,
          activeBillingInterval,
          matchBillingInterval: true,
        });
        const isLoading = loadingPlanId === plan.id;
        const isEnterprise = plan.slug === "enterprise";

        return buildPlanCardViewModel({
          plan,
          locale,
          billingInterval,
          yearlyDiscountPercentage,
          appliedPromo,
          pricingLabels,
          ctaLabels,
          isHighlighted,
          isCurrent,
          isLoading,
          canUpgrade,
          isSettings: true,
          isUpgradeAction: isUpgrade(plan),
          isDowngradeAction: isDowngrade(plan),
          downgradeActionsBlocked,
          downgradeBlockedTitle,
          onCtaClick: async () => {
            if (isEnterprise) {
              const contactSalesUrl = getContactSalesUrl();
              if (contactSalesUrl) {
                window.location.href = contactSalesUrl;
              }
              return;
            }
            if (!isCurrent && canUpgrade) {
              startCheckout(plan.id);
            }
          },
        });
      }),
    [
      plans,
      locale,
      billingInterval,
      yearlyDiscountPercentage,
      appliedPromo,
      pricingLabels,
      ctaLabels,
      activePlanId,
      activeBillingInterval,
      loadingPlanId,
      canUpgrade,
      startCheckout,
      isUpgrade,
      isDowngrade,
      downgradeActionsBlocked,
      downgradeBlockedTitle,
    ]
  );
}

export type { PlanCardViewModel };
