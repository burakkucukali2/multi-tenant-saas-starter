"use client";

import { BillingPlanChangeHost } from "@components/features/settings/billing/billing-plan-change-host";
import { BillingPlanSection } from "@components/features/settings/billing/components/billing-plan-section";
import type { ProrationPreview } from "@modules/billing/billing-plan-change.service";
import type { PendingPlanChange } from "@modules/billing/hooks/usePlanActions";
import type { AppliedPromo, Plan, Subscription } from "@modules/billing/types";

interface SettingsBillingPlanAreaProps {
  plans: Plan[];
  activeSubscription: Subscription | null;
  hasActiveSubscription: boolean;
  billingInterval: "month" | "year";
  setBillingInterval: (v: "month" | "year") => void;
  yearlyDiscountPercentage: number | null;
  hasYearlyDiscount: boolean;
  loadingPlanId: string | null;
  appliedPromo: AppliedPromo | null;
  promoCode: string;
  setPromoCode: (v: string) => void;
  promoError: string | null;
  promoValidating: boolean;
  applyPromoCode: () => void;
  removePromoCode: () => void;
  onPlanSelect: (planId: string) => void;
  isUpgrade: (plan: Plan) => boolean;
  isDowngrade: (plan: Plan) => boolean;
  pendingChange: PendingPlanChange | null;
  prorationPreview: ProrationPreview | null;
  prorationLoading: boolean;
  workspaceSlug: string;
  currentPlan: Plan | null;
  dismissPendingChange: () => void;
  confirmPlanChange: (paymentMethodId?: string) => Promise<void>;
}

export function SettingsBillingPlanArea({
  plans,
  activeSubscription,
  hasActiveSubscription,
  billingInterval,
  setBillingInterval,
  yearlyDiscountPercentage,
  hasYearlyDiscount,
  loadingPlanId,
  appliedPromo,
  promoCode,
  setPromoCode,
  promoError,
  promoValidating,
  applyPromoCode,
  removePromoCode,
  onPlanSelect,
  isUpgrade,
  isDowngrade,
  pendingChange,
  prorationPreview,
  prorationLoading,
  workspaceSlug,
  currentPlan,
  dismissPendingChange,
  confirmPlanChange,
}: SettingsBillingPlanAreaProps) {
  return (
    <>
      <BillingPlanSection
        plans={plans}
        activeSubscription={activeSubscription}
        hasActiveSubscription={hasActiveSubscription}
        billingInterval={billingInterval}
        setBillingInterval={setBillingInterval}
        yearlyDiscountPercentage={yearlyDiscountPercentage}
        hasYearlyDiscount={hasYearlyDiscount}
        loadingPlanId={loadingPlanId}
        appliedPromo={appliedPromo}
        canManage
        onSelect={onPlanSelect}
        isUpgrade={isUpgrade}
        isDowngrade={isDowngrade}
        promoCode={promoCode}
        setPromoCode={setPromoCode}
        promoError={promoError}
        promoValidating={promoValidating}
        applyPromoCode={applyPromoCode}
        removePromoCode={removePromoCode}
      />
      {pendingChange && activeSubscription && (
        <BillingPlanChangeHost
          pendingChange={pendingChange}
          activeSubscription={activeSubscription}
          currentPlan={currentPlan}
          billingInterval={billingInterval}
          yearlyDiscountPercentage={yearlyDiscountPercentage}
          workspaceSlug={workspaceSlug}
          prorationPreview={prorationPreview}
          prorationLoading={prorationLoading}
          onDismiss={dismissPendingChange}
          onConfirm={confirmPlanChange}
        />
      )}
    </>
  );
}
