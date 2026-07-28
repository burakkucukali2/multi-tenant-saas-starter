import type { AppliedPromo } from "@modules/billing/types";

import { formatMoneyFromMinorUnits } from "@lib/money";

export function computeDiscountedPrice(
  priceAmount: number,
  discountType: "percentage" | "fixed",
  discountValue: number
): number {
  if (discountType === "percentage") {
    return Math.max(0, priceAmount - Math.round((priceAmount * discountValue) / 100));
  }
  return Math.max(0, priceAmount - discountValue);
}

export function formatDiscount(promo: AppliedPromo, currency: string, locale: string): string {
  if (promo.discount_type === "percentage") {
    return `${promo.discount_value}% off`;
  }
  return `${formatMoneyFromMinorUnits(promo.discount_value, currency, locale)} off`;
}

export function getDiscountedDisplay(
  priceAmount: number | null,
  promo: AppliedPromo | null | undefined,
  currency: string,
  locale: string
): string | null {
  if (!promo || priceAmount === null) return null;
  const discounted = computeDiscountedPrice(priceAmount, promo.discount_type, promo.discount_value);
  return formatMoneyFromMinorUnits(discounted, currency, locale);
}
