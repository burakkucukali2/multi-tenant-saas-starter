import type { AppliedPromo, Plan } from "@modules/billing/types";

import type { PlanCardCtaViewModel, PlanCardViewModel } from "@components/pricing/types";
import { resolveCTAState, type CTALabelKey } from "./cta-state";
import {
  resolveDiscountDisplay,
  resolveFeatures,
  resolvePriceDisplay,
} from "./pricing-display";

type PricingLabels = {
  customPrice: string;
  yearlyNote: (total: string, discountPct: number) => string;
};

type CtaLabels = Record<CTALabelKey, string>;

type BuildPlanCardViewModelInput = {
  plan: Plan;
  locale: string;
  billingInterval: "month" | "year";
  yearlyDiscountPercentage: number | null | undefined;
  appliedPromo: AppliedPromo | null;
  pricingLabels: PricingLabels;
  ctaLabels: CtaLabels;
  isHighlighted: boolean;
  isCurrent?: boolean;
  isLoading?: boolean;
  canUpgrade?: boolean;
  isUpgradeAction?: boolean;
  isDowngradeAction?: boolean;
  downgradeActionsBlocked?: boolean;
  downgradeBlockedTitle?: string | null;
  isSettings?: boolean;
  onCtaClick?: () => void | Promise<void>;
};

export function buildPlanCardViewModel({
  plan,
  locale,
  billingInterval,
  yearlyDiscountPercentage,
  appliedPromo,
  pricingLabels,
  ctaLabels,
  isHighlighted,
  isCurrent,
  isLoading = false,
  canUpgrade = true,
  isUpgradeAction = false,
  isDowngradeAction = false,
  downgradeActionsBlocked = false,
  downgradeBlockedTitle = null,
  isSettings = false,
  onCtaClick,
}: BuildPlanCardViewModelInput): PlanCardViewModel {
  const price = resolvePriceDisplay(
    plan,
    billingInterval,
    yearlyDiscountPercentage,
    pricingLabels,
    locale
  );
  const discount = resolveDiscountDisplay(price, appliedPromo, plan.currency, locale);
  const features = resolveFeatures(plan, locale);
  const displayName = plan.name_i18n?.[locale] ?? plan.name;
  const displayDescription = plan.description_i18n?.[locale] ?? plan.description;

  const ctaState = resolveCTAState(
    plan,
    isCurrent,
    isHighlighted,
    isLoading,
    canUpgrade,
    isSettings,
    isUpgradeAction,
    isDowngradeAction,
    downgradeActionsBlocked,
    downgradeBlockedTitle
  );

  const cta: PlanCardCtaViewModel = {
    label: ctaLabels[ctaState.labelKey],
    disabled: ctaState.disabled,
    variant: ctaState.variant,
    disabledTitle: ctaState.disabledTitle,
    loading: isLoading,
    onClick: onCtaClick,
  };

  return {
    id: plan.id,
    name: displayName,
    description: displayDescription ?? undefined,
    features,
    price,
    discount,
    isHighlighted,
    isCurrent,
    cta,
  };
}
