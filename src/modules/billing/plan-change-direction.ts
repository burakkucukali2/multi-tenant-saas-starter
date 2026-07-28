import type Stripe from "stripe";

export type PlanChangeDirection = "upgrade" | "downgrade" | "none";

type ClassifyPlanChangeInput = {
  currentPlanId: string;
  currentPlanPrice: number | null;
  currentInterval: "month" | "year";
  targetPlanId: string;
  targetPlanPrice: number | null;
  targetInterval: "month" | "year";
};

function planPriceRank(priceAmount: number | null): number {
  return priceAmount ?? 0;
}

export function classifyPlanChange(input: ClassifyPlanChangeInput): PlanChangeDirection {
  if (input.currentPlanId === input.targetPlanId && input.currentInterval === input.targetInterval) {
    return "none";
  }

  const currentPrice = planPriceRank(input.currentPlanPrice);
  const targetPrice = planPriceRank(input.targetPlanPrice);

  if (targetPrice > currentPrice) {
    return "upgrade";
  }

  if (targetPrice < currentPrice) {
    return "downgrade";
  }

  if (input.currentInterval === "month" && input.targetInterval === "year") {
    return "upgrade";
  }

  if (input.currentInterval === "year" && input.targetInterval === "month") {
    return "downgrade";
  }

  return "none";
}

export function isSubscriptionAutoRenew(cancelAtPeriodEnd: boolean): boolean {
  return !cancelAtPeriodEnd;
}

export function shouldApplyScheduledDowngrade(
  invoice: Stripe.Invoice,
  scheduledChangeAt: string | null
): boolean {
  if (invoice.billing_reason !== "subscription_cycle") {
    return false;
  }

  if (!scheduledChangeAt) {
    return false;
  }

  const scheduledAtMs = new Date(scheduledChangeAt).getTime();
  const renewalLine = invoice.lines.data.find(line => line.period?.end);
  const renewalEndMs = renewalLine?.period?.end ? renewalLine.period.end * 1000 : null;

  if (!renewalEndMs) {
    return false;
  }

  return Math.abs(scheduledAtMs - renewalEndMs) < 60_000;
}
