import type { Plan } from "@modules/billing/types";

export type CTAVariant = "default" | "outline" | "ghost";

export type CTALabelKey =
  | "currentPlan"
  | "contactSales"
  | "getStarted"
  | "redirecting"
  | "upgrade"
  | "downgrade"
  | "downgradeScheduled";

export type CTAState = {
  labelKey: CTALabelKey;
  disabled: boolean;
  variant: CTAVariant;
  isEnterprise: boolean;
  disabledTitle?: string;
};

export function resolveCTAState(
  plan: Plan,
  isCurrent: boolean | undefined,
  isHighlighted: boolean,
  isLoading: boolean,
  canUpgrade: boolean,
  isSettings: boolean,
  isUpgradeAction?: boolean,
  isDowngradeAction?: boolean,
  downgradeActionsBlocked?: boolean,
  downgradeBlockedTitle?: string | null
): CTAState {
  const isEnterprise = plan.slug === "enterprise";

  if (isCurrent) {
    return { labelKey: "currentPlan", disabled: true, variant: "outline", isEnterprise };
  }
  if (isEnterprise) {
    return { labelKey: "contactSales", disabled: false, variant: "ghost", isEnterprise };
  }
  if (isSettings && !canUpgrade) {
    return { labelKey: "getStarted", disabled: true, variant: "outline", isEnterprise };
  }
  if (isLoading) {
    return {
      labelKey: "redirecting",
      disabled: true,
      variant: isHighlighted ? "default" : "outline",
      isEnterprise,
    };
  }

  if (isSettings && isUpgradeAction) {
    return {
      labelKey: "upgrade",
      disabled: false,
      variant: isHighlighted ? "default" : "outline",
      isEnterprise,
    };
  }

  if (isSettings && isDowngradeAction && downgradeActionsBlocked) {
    return {
      labelKey: "downgradeScheduled",
      disabled: true,
      variant: "outline",
      isEnterprise,
      disabledTitle: downgradeBlockedTitle ?? undefined,
    };
  }

  if (isSettings && isDowngradeAction) {
    return { labelKey: "downgrade", disabled: false, variant: "outline", isEnterprise };
  }

  return {
    labelKey: "getStarted",
    disabled: false,
    variant: isHighlighted ? "default" : "outline",
    isEnterprise,
  };
}
