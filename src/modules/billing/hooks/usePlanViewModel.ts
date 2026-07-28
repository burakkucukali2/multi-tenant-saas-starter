"use client";

import { useLocale } from "next-intl";

import { formatFeatureLabel, formatStorageValue } from "@lib/formatters/billing";
import { formatMoneyFromMinorUnits } from "@lib/money";
import type { Plan } from "@modules/billing/types";

export type PlanFeatureRow = {
  key: string;
  label: string;
  value: string;
};

export type PlanViewModel = {
  isEnterprise: boolean;
  priceDisplay: string | null;
  features: PlanFeatureRow[];
};

export function usePlanViewModel(plan: Plan): PlanViewModel {
  const locale = useLocale();
  const isEnterprise = plan.slug === "enterprise";

  const priceDisplay =
    isEnterprise || plan.price_amount === null
      ? null
      : formatMoneyFromMinorUnits(plan.price_amount, plan.currency, locale);

  const features: PlanFeatureRow[] = Object.entries(plan.features)
    .filter(([, v]) => v !== false && v !== null && v !== undefined)
    .map(([key, value]) => ({
      key,
      label: formatFeatureLabel(key),
      value: formatStorageValue(key, value),
    }));

  return { isEnterprise, priceDisplay, features };
}
