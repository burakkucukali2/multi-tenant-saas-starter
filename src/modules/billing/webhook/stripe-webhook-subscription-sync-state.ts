import type Stripe from "stripe";

export function isEnterpriseCustomPrice(price: Stripe.Price | null | undefined): boolean {
  return price?.metadata?.["enterprise"] === "true";
}

export function mapStripeSubscriptionStatusToAppRow(
  stripeStatus: Stripe.Subscription.Status,
  cancelAtPeriodEnd: boolean
): string {
  if (stripeStatus === "unpaid") return "unpaid";
  if (stripeStatus === "canceled") {
    return cancelAtPeriodEnd ? "expired" : "canceled";
  }
  return stripeStatus;
}

export function computeSubscriptionUpdatedWebhookPatch(input: {
  existingRow: {
    pending_upgrade_plan_id: string | null;
    pending_upgrade_invoice_id: string | null;
    plan_id: string;
    billing_interval: string | null;
    status: string;
  };
  subscription: Stripe.Subscription;
  period: { current_period_start: string; current_period_end: string };
  stripePriceId: string | null;
  item: Stripe.SubscriptionItem | undefined;
  planFromStripePrice: { id: string } | null;
}): Record<string, unknown> {
  const { existingRow, subscription, period, stripePriceId, item, planFromStripePrice } = input;
  const isUpgradePending = existingRow.status === "upgrade_pending";

  const base: Record<string, unknown> = {
    ...period,
    cancel_at_period_end: subscription.cancel_at_period_end,
    trial_end: subscription.trial_end
      ? new Date(subscription.trial_end * 1000).toISOString()
      : null,
  };

  const statusFromStripe = !isUpgradePending
    ? {
        status: mapStripeSubscriptionStatusToAppRow(
          subscription.status,
          subscription.cancel_at_period_end
        ),
      }
    : {};

  const graceClear =
    subscription.status === "active" ? { grace_period_ends_at: null as string | null } : {};

  let pendingPlan: Record<string, unknown> = {};
  if (existingRow.pending_upgrade_plan_id && subscription.status === "active") {
    pendingPlan = {
      status: "active",
      plan_id: existingRow.pending_upgrade_plan_id,
      pending_upgrade_plan_id: null,
      pending_upgrade_invoice_id: null,
    };
  } else if (!existingRow.pending_upgrade_plan_id) {
    const currentPrice = item?.price ?? null;
    const planIdFromResolution =
      stripePriceId && !isEnterpriseCustomPrice(currentPrice)
        ? (planFromStripePrice?.id ?? subscription.metadata?.plan_id)
        : !stripePriceId
          ? subscription.metadata?.plan_id
          : undefined;
    pendingPlan = planIdFromResolution ? { plan_id: planIdFromResolution } : {};
  }

  const billingInterval = subscription.metadata?.billing_interval as "month" | "year" | undefined;
  const billingIntervalFromPrice = item?.price?.recurring?.interval
    ? item.price.recurring.interval === "year"
      ? "year"
      : "month"
    : undefined;
  const billingIntervalPatch = billingInterval
    ? { billing_interval: billingInterval }
    : billingIntervalFromPrice !== undefined
      ? { billing_interval: billingIntervalFromPrice }
      : {};

  return { ...base, ...statusFromStripe, ...graceClear, ...pendingPlan, ...billingIntervalPatch };
}

export function resolveDeletedSubscriptionStatus(input: {
  dbCancelAtPeriodEnd: boolean | null | undefined;
  stripeCancelAtPeriodEnd: boolean;
}): "expired" | "canceled" {
  return input.dbCancelAtPeriodEnd || input.stripeCancelAtPeriodEnd ? "expired" : "canceled";
}

export function buildSubscriptionDeletedPatch(
  nextStatus: "expired" | "canceled"
): Record<string, unknown> {
  return {
    status: nextStatus,
    scheduled_plan_id: null,
    scheduled_interval: null,
    scheduled_change_at: null,
    cancel_at_period_end: false,
  };
}
