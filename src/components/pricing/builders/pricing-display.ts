import { formatDiscount, getDiscountedDisplay } from "@components/features/settings/billing/utils";
import type { AppliedPromo, Plan } from "@modules/billing/types";

import { formatFeatureLabel, formatStorageValue } from "@lib/formatters/billing";
import { formatMoneyFromMinorUnits } from "@lib/money";

export type PriceResult = {
  displayAmount: string;
  period: string | null;
  rawAmount: number | null;
  yearlyNote: string | null;
};

function calculateMonthlyAmount(
  priceAmount: number,
  billingInterval: "month" | "year",
  discountPercentage: number | null | undefined
): { amount: number; hasYearlyDiscount: boolean; discountPct: number } {
  const isYearly =
    billingInterval === "year" &&
    typeof discountPercentage === "number" &&
    discountPercentage > 0 &&
    priceAmount > 0;

  const discountPct = isYearly ? discountPercentage! : 0;
  const amount = isYearly ? Math.round(priceAmount * (1 - discountPct / 100)) : priceAmount;

  return { amount, hasYearlyDiscount: isYearly, discountPct };
}

export function resolvePriceDisplay(
  plan: Plan,
  billingInterval: "month" | "year",
  yearlyDiscountPercentage: number | null | undefined,
  labels: { customPrice: string; yearlyNote: (total: string, discountPct: number) => string },
  locale: string
): PriceResult {
  if (plan.slug === "enterprise" || plan.price_amount === null) {
    return { displayAmount: labels.customPrice, period: null, rawAmount: null, yearlyNote: null };
  }

  const { amount, hasYearlyDiscount, discountPct } = calculateMonthlyAmount(
    plan.price_amount,
    billingInterval,
    yearlyDiscountPercentage
  );

  return {
    displayAmount: formatMoneyFromMinorUnits(amount, plan.currency, locale),
    period: "/mo",
    rawAmount: amount,
    yearlyNote: hasYearlyDiscount
      ? labels.yearlyNote(formatMoneyFromMinorUnits(amount * 12, plan.currency, locale), discountPct)
      : null,
  };
}

export type DiscountResult = {
  hasDiscount: boolean;
  discountedAmount: string | null;
  discountLabel: string | null;
  originalAmount: string;
};

export function resolveDiscountDisplay(
  price: PriceResult,
  appliedPromo: AppliedPromo | null,
  currency: string,
  locale: string
): DiscountResult {
  const discountedAmount = getDiscountedDisplay(price.rawAmount, appliedPromo, currency, locale);
  const hasDiscount = !!discountedAmount && discountedAmount !== price.displayAmount;

  return {
    hasDiscount,
    discountedAmount: hasDiscount ? discountedAmount : null,
    discountLabel: hasDiscount && appliedPromo ? formatDiscount(appliedPromo, currency, locale) : null,
    originalAmount: price.displayAmount,
  };
}

export type FeatureItem = { key: string; label: string; value: string };

export function resolveFeatures(plan: Plan, locale?: string): FeatureItem[] {
  const source =
    locale && plan.features_i18n?.[locale] ? plan.features_i18n[locale] : plan.features;

  return Object.entries(source)
    .filter(([, v]) => v !== false && v !== null && v !== undefined)
    .map(([key, value]) => ({
      key,
      label: formatFeatureLabel(key),
      value: formatStorageValue(key, value),
    }));
}
