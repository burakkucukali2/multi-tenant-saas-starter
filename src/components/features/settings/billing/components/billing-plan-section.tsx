"use client";

import { SettingsPlanGridContainer } from "@components/pricing/containers/settings-plan-grid-container";
import { PromoCodeSection } from "@components/features/settings/billing/components/promo-code-section";
import type { AppliedPromo, Plan, Subscription } from "@modules/billing/types";
import { useTranslations } from "next-intl";

interface BillingPlanSectionProps {
  plans: Plan[];
  activeSubscription: Subscription | null;
  hasActiveSubscription: boolean;
  billingInterval: "month" | "year";
  setBillingInterval: (v: "month" | "year") => void;
  yearlyDiscountPercentage: number | null;
  hasYearlyDiscount: boolean;
  loadingPlanId: string | null;
  appliedPromo: AppliedPromo | null;
  canManage: boolean;
  onSelect: (planId: string) => void;
  isUpgrade: (plan: Plan) => boolean;
  isDowngrade: (plan: Plan) => boolean;
  promoCode: string;
  setPromoCode: (v: string) => void;
  promoError: string | null;
  promoValidating: boolean;
  applyPromoCode: () => void;
  removePromoCode: () => void;
}

export function BillingPlanSection({
  plans,
  activeSubscription,
  hasActiveSubscription,
  billingInterval,
  setBillingInterval,
  yearlyDiscountPercentage,
  hasYearlyDiscount,
  loadingPlanId,
  appliedPromo,
  canManage,
  onSelect,
  isUpgrade,
  isDowngrade,
  promoCode,
  setPromoCode,
  promoError,
  promoValidating,
  applyPromoCode,
  removePromoCode,
}: BillingPlanSectionProps) {
  const t = useTranslations("settings.billing");

  const downgradeBlockedTitle = activeSubscription?.scheduled_plan_id
    ? t("downgradeActionsBlockedHint")
    : null;

  return (
    <>
      {!canManage && <p className="text-sm text-muted-foreground">{t("noPermission")}</p>}

      {canManage && activeSubscription?.scheduled_plan_id && (
        <p className="text-center text-sm text-muted-foreground">{t("scheduledDowngradePlansNotice")}</p>
      )}

      {canManage && !hasActiveSubscription && (
        <div className="flex justify-center">
          <div className="w-full max-w-sm">
            <PromoCodeSection
              promoCode={promoCode}
              setPromoCode={setPromoCode}
              promoError={promoError}
              promoValidating={promoValidating}
              appliedPromo={appliedPromo}
              applyPromoCode={applyPromoCode}
              removePromoCode={removePromoCode}
            />
          </div>
        </div>
      )}

      <SettingsPlanGridContainer
        plans={plans}
        activeSubscription={activeSubscription}
        billingInterval={billingInterval}
        setBillingInterval={setBillingInterval}
        yearlyDiscountPercentage={yearlyDiscountPercentage}
        hasYearlyDiscount={hasYearlyDiscount}
        loadingPlanId={hasActiveSubscription ? null : loadingPlanId}
        appliedPromo={appliedPromo}
        canUpgrade={canManage}
        startCheckout={onSelect}
        isUpgrade={isUpgrade}
        isDowngrade={isDowngrade}
        downgradeBlockedTitle={downgradeBlockedTitle}
      />
    </>
  );
}
