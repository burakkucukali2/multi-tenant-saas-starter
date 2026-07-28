import type { Plan } from "@modules/billing/types";

import { formatMoneyFromMinorUnits, formatPlanPriceFromMinorUnits } from "@lib/money";

export function resolveDisplayPrice(
  plan: Plan,
  interval: "month" | "year",
  discountPct: number | null
): number | null {
  if (plan.price_amount === null) return null;
  if (interval === "year" && discountPct) {
    return Math.round(plan.price_amount * (1 - discountPct / 100)) * 12;
  }
  return plan.price_amount;
}

export function formatPrice(
  amount: number | null,
  currency: string,
  interval: "month" | "year",
  freeLabel: string,
  locale: string
): string {
  return formatPlanPriceFromMinorUnits(amount, currency, interval, locale, freeLabel);
}

export function formatAmount(amount: number, currency: string, locale: string): string {
  return formatMoneyFromMinorUnits(amount, currency, locale);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
