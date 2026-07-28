import { AppError } from "@lib/app-error";
import { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";
import { DOWNGRADE_ALREADY_SCHEDULED_CODE } from "@modules/billing/billing-errors";
import { classifyPlanChange } from "@modules/billing/plan-change-direction";
import type { Role } from "@lib/rbac/types";
import type { User } from "@lib/server/types";
import { stripe } from "@lib/stripe/client";
import {
  applyDowngradeToSubscription,
  getActiveSubscription,
  getBillingSettings,
  getMembershipRole,
  getPlanByStripePrice,
  getPlanWithLimits,
  getWorkspaceBasic,
  markSubscriptionUpgradePending,
  recordSubscriptionPaymentFailure,
  resumeSubscription,
  scheduleSubscriptionDowngrade,
  setSubscriptionCancelAtPeriodEnd,
  syncSubscription,
} from "@modules/billing/billing.repository";
import { setDefaultPaymentMethodService } from "@modules/billing/billing-payment-method.service";
import type { Subscription } from "@modules/billing/types";
import type { IDatabaseClient } from "@services/interfaces/database";
import type Stripe from "stripe";

const GRACE_PERIOD_DAYS = 7;

async function requireActiveSub(supabase: IDatabaseClient, workspaceId: string) {
  const sub = await getActiveSubscription(supabase, workspaceId);
  if (!sub) throw new AppError("No active subscription found", 404);
  return sub;
}

async function requirePlan(supabase: IDatabaseClient, planId: string) {
  const plan = await getPlanWithLimits(supabase, planId);
  if (!plan) throw new AppError("Plan not found", 404);
  return plan;
}

function buildYearlyUnitAmount(priceAmount: number, discountPct: number | null): number {
  const discount = discountPct ?? 0;
  return Math.round(priceAmount * (1 - discount / 100)) * 12;
}

async function resolveTargetPrice(
  targetPlan: Awaited<ReturnType<typeof getPlanWithLimits>>,
  interval: "month" | "year",
  yearlyDiscountPct: number | null
): Promise<string> {
  if (!targetPlan) throw new AppError("Plan not found", 404);

  if (interval === "year" && targetPlan.price_amount && targetPlan.price_amount > 0) {
    const unitAmount = buildYearlyUnitAmount(targetPlan.price_amount, yearlyDiscountPct);
    const newPrice = await stripe.prices.create({
      currency: targetPlan.currency,
      unit_amount: unitAmount,
      recurring: { interval: "year" },
      ...(targetPlan.stripe_product_id
        ? { product: targetPlan.stripe_product_id }
        : { product_data: { name: targetPlan.name } }),
    });
    return newPrice.id;
  }

  if (!targetPlan.stripe_price_id) {
    throw new AppError("Plan not available for monthly billing", 400);
  }
  return targetPlan.stripe_price_id;
}

export type ProrationPreview = {
  amountDue: number;
  currency: string;
  lines: Array<{ description: string; amount: number }>;
};

export async function previewUpgradeProrationService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  targetPlanId: string,
  billingInterval?: "month" | "year"
): Promise<ProrationPreview> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const currentSub = await requireActiveSub(supabase, workspaceId);

  const [targetPlan, billingSettings] = await Promise.all([
    requirePlan(supabase, targetPlanId),
    getBillingSettings(supabase),
  ]);

  const effectiveInterval = billingInterval ?? currentSub.billing_interval ?? "month";
  const targetPriceId = await resolveTargetPrice(
    targetPlan,
    effectiveInterval,
    billingSettings.yearly_discount_percentage
  );

  const stripeSub = await stripe.subscriptions.retrieve(currentSub.stripe_subscription_id);
  const currentItem = stripeSub.items.data[0];

  const prorationDate = Math.floor(Date.now() / 1000);

  const preview = await stripe.invoices.createPreview({
    customer: stripeSub.customer as string,
    subscription: currentSub.stripe_subscription_id,
    subscription_details: {
      items: [
        { id: currentItem.id, deleted: true },
        { price: targetPriceId, quantity: 1 },
      ],
      proration_behavior: "always_invoice",
      proration_date: prorationDate,
    },
  });

  function isProrationLine(line: Stripe.InvoiceLineItem): boolean {
    return (
      line.parent?.invoice_item_details?.proration === true ||
      line.parent?.subscription_item_details?.proration === true
    );
  }

  const prorationLines = preview.lines.data.filter(isProrationLine);
  const prorationAmount = prorationLines.reduce(
    (sum: number, line: Stripe.InvoiceLineItem) => sum + line.amount,
    0
  );

  return {
    amountDue: Math.max(0, prorationAmount),
    currency: preview.currency,
    lines: prorationLines.map((line: Stripe.InvoiceLineItem) => ({
      description: line.description ?? "",
      amount: line.amount,
    })),
  };
}

export async function upgradeSubscriptionService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  targetPlanId: string,
  billingInterval?: "month" | "year",
  paymentMethodId?: string
): Promise<{ pendingInvoiceId: string; paid: boolean }> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const currentSub = await requireActiveSub(supabase, workspaceId);

  const [targetPlan, currentPlan, billingSettings, workspace] = await Promise.all([
    requirePlan(supabase, targetPlanId),
    getPlanWithLimits(supabase, currentSub.plan_id),
    getBillingSettings(supabase),
    getWorkspaceBasic(supabase, workspaceId),
  ]);

  if (!workspace) throw new AppError("Workspace not found", 404);

  const effectiveInterval = billingInterval ?? currentSub.billing_interval ?? "month";
  const changeDirection = classifyPlanChange({
    currentPlanId: currentSub.plan_id,
    currentPlanPrice: currentPlan?.price_amount ?? null,
    currentInterval: currentSub.billing_interval ?? "month",
    targetPlanId,
    targetPlanPrice: targetPlan.price_amount,
    targetInterval: effectiveInterval,
  });

  if (changeDirection === "none") {
    throw new AppError("Subscription is already on the selected plan and billing interval", 400);
  }

  if (changeDirection === "downgrade") {
    throw new AppError("Use downgradeSubscription for switching to a lower-priced plan", 400);
  }
  const targetPriceId = await resolveTargetPrice(
    targetPlan,
    effectiveInterval,
    billingSettings.yearly_discount_percentage
  );

  const stripeSub = await stripe.subscriptions.retrieve(currentSub.stripe_subscription_id);
  const currentItem = stripeSub.items.data[0];

  if (paymentMethodId) {
    await setDefaultPaymentMethodService(supabase, user, workspaceId, paymentMethodId);
  }

  const prorationDate = Math.floor(Date.now() / 1000);

  const upgradeIdempotencyKey = `upgrade-${currentSub.stripe_subscription_id}-${targetPlanId}-${effectiveInterval}`;

  const updated = await stripe.subscriptions.update(
    currentSub.stripe_subscription_id,
    {
      items: [
        { id: currentItem.id, deleted: true },
        { price: targetPriceId, quantity: 1 },
      ],
      proration_behavior: "always_invoice",
      proration_date: prorationDate,
      payment_behavior: "pending_if_incomplete",
    },
    { idempotencyKey: upgradeIdempotencyKey }
  );

  const latestInvoiceId = updated.latest_invoice as string | null;
  if (!latestInvoiceId) {
    throw new AppError("Stripe did not create a proration invoice", 500);
  }

  await stripe.subscriptions.update(
    currentSub.stripe_subscription_id,
    {
      metadata: {
        plan_id: targetPlanId,
        billing_interval: effectiveInterval,
      },
    },
    { idempotencyKey: `${upgradeIdempotencyKey}-metadata` }
  );

  const invoice = await stripe.invoices.retrieve(latestInvoiceId);

  let latestInvoice = invoice;
  if (latestInvoice.status === "draft") {
    latestInvoice = await stripe.invoices.finalizeInvoice(latestInvoiceId, {
      auto_advance: true,
    });
  }

  await markSubscriptionUpgradePending(
    supabase,
    currentSub.stripe_subscription_id,
    targetPlanId,
    latestInvoiceId,
    effectiveInterval,
    currentSub.plan_id,
    currentSub.billing_interval
  );

  let paid = latestInvoice.status === "paid";

  if (!paid) {
    try {
      latestInvoice = await stripe.invoices.pay(
        latestInvoiceId,
        paymentMethodId ? { payment_method: paymentMethodId } : undefined,
        { idempotencyKey: `pay-${latestInvoiceId}-${paymentMethodId ?? "default"}` }
      );
      paid = latestInvoice.status === "paid";
    } catch {
      await recordSubscriptionPaymentFailure(
        supabase,
        currentSub.stripe_subscription_id,
        latestInvoiceId,
        new Date().toISOString()
      );
    }
  }

  return { pendingInvoiceId: latestInvoiceId, paid };
}

export async function downgradeSubscriptionService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  targetPlanId: string,
  billingInterval?: "month" | "year"
): Promise<{ scheduledAt: string; subscription: Subscription }> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const currentSub = await requireActiveSub(supabase, workspaceId);

  const [targetPlan, currentPlan] = await Promise.all([
    requirePlan(supabase, targetPlanId),
    getPlanWithLimits(supabase, currentSub.plan_id),
  ]);

  const effectiveInterval: NonNullable<Subscription["scheduled_interval"]> =
    billingInterval ?? currentSub.billing_interval ?? "month";
  const changeDirection = classifyPlanChange({
    currentPlanId: currentSub.plan_id,
    currentPlanPrice: currentPlan?.price_amount ?? null,
    currentInterval: currentSub.billing_interval ?? "month",
    targetPlanId,
    targetPlanPrice: targetPlan.price_amount,
    targetInterval: effectiveInterval,
  });

  if (changeDirection === "none") {
    throw new AppError("Subscription is already on the selected plan and billing interval", 400);
  }

  if (changeDirection === "upgrade") {
    throw new AppError("Use upgradeSubscription for switching to a higher-priced plan", 400);
  }

  if (currentSub.scheduled_plan_id) {
    throw new AppError(DOWNGRADE_ALREADY_SCHEDULED_CODE, 409);
  }

  const scheduledAt = currentSub.current_period_end;

  const scheduleResult = await scheduleSubscriptionDowngrade(
    supabase,
    currentSub.stripe_subscription_id,
    targetPlanId,
    effectiveInterval,
    scheduledAt
  );

  if (!scheduleResult.applied) {
    throw new AppError(DOWNGRADE_ALREADY_SCHEDULED_CODE, 409);
  }

  const subscription = await getActiveSubscription(supabase, workspaceId);
  if (!subscription) throw new AppError("No active subscription found", 404);
  if (subscription.scheduled_plan_id !== targetPlanId) {
    throw new AppError("Failed to persist scheduled downgrade", 500);
  }

  return { scheduledAt, subscription };
}

export async function cancelSubscriptionService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string
): Promise<{ cancelAtPeriodEnd: boolean; subscription: Subscription }> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const currentSub = await requireActiveSub(supabase, workspaceId);

  await stripe.subscriptions.update(currentSub.stripe_subscription_id, {
    cancel_at_period_end: true,
  });

  await setSubscriptionCancelAtPeriodEnd(supabase, currentSub.stripe_subscription_id, true);

  const subscription = await getActiveSubscription(supabase, workspaceId);
  if (!subscription) throw new AppError("No active subscription found", 404);
  if (!subscription.cancel_at_period_end) {
    throw new AppError("Failed to persist subscription cancellation", 500);
  }

  return { cancelAtPeriodEnd: true, subscription };
}

export async function resumeSubscriptionService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string
): Promise<{ subscription: Subscription }> {
  const membership = await getMembershipRole(supabase, user.id, workspaceId);
  if (!membership) throw new AppError("Forbidden", 403);
  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  const currentSub = await requireActiveSub(supabase, workspaceId);

  if (!currentSub.cancel_at_period_end && !currentSub.scheduled_plan_id) {
    throw new AppError("Subscription is not scheduled for cancellation or downgrade", 400);
  }

  if (currentSub.cancel_at_period_end) {
    await stripe.subscriptions.update(currentSub.stripe_subscription_id, {
      cancel_at_period_end: false,
    });
  }

  await resumeSubscription(supabase, currentSub.stripe_subscription_id);

  const subscription = await getActiveSubscription(supabase, workspaceId);
  if (!subscription) throw new AppError("No active subscription found", 404);
  if (subscription.cancel_at_period_end || subscription.scheduled_plan_id) {
    throw new AppError("Failed to clear scheduled subscription change", 500);
  }

  return { subscription };
}

export async function syncSubscriptionFromStripeService(
  supabase: IDatabaseClient,
  stripeSubscriptionId: string
): Promise<void> {
  const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
  const item = stripeSub.items.data[0];
  const stripePriceId = item?.price?.id ?? null;

  const update: Record<string, unknown> = {
    status: stripeSub.status,
    current_period_start: new Date(item.current_period_start * 1000).toISOString(),
    current_period_end: new Date(item.current_period_end * 1000).toISOString(),
    cancel_at_period_end: stripeSub.cancel_at_period_end,
    trial_end: stripeSub.trial_end ? new Date(stripeSub.trial_end * 1000).toISOString() : null,
  };

  const isEnterprisePrice = item?.price?.metadata?.["enterprise"] === "true";

  if (stripePriceId && !isEnterprisePrice) {
    const planByPrice = await getPlanByStripePrice(supabase, stripePriceId);
    if (planByPrice) {
      update.plan_id = planByPrice.id;
    } else {
      const metadataPlanId = stripeSub.metadata?.plan_id ?? null;
      if (metadataPlanId) update.plan_id = metadataPlanId;
    }
  } else if (!isEnterprisePrice) {
    const metadataPlanId = stripeSub.metadata?.plan_id ?? null;
    if (metadataPlanId) update.plan_id = metadataPlanId;
  }

  const metadataInterval = stripeSub.metadata?.billing_interval ?? null;
  const priceInterval = item?.price?.recurring?.interval ?? null;
  const billingInterval =
    metadataInterval ??
    (priceInterval === "year" ? "year" : priceInterval === "month" ? "month" : null);
  if (billingInterval) update.billing_interval = billingInterval;

  await syncSubscription(supabase, stripeSubscriptionId, update);
}

export async function applyScheduledDowngradeService(
  supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  targetPlanId: string,
  targetInterval: "month" | "year",
  billingSettings: { yearly_discount_percentage: number | null }
): Promise<void> {
  const targetPlan = await getPlanWithLimits(supabase, targetPlanId);
  if (!targetPlan) return;

  const stripeSub = await stripe.subscriptions.retrieve(stripeSubscriptionId);
  const currentItem = stripeSub.items.data[0];
  const useYearly =
    targetInterval === "year" && targetPlan.price_amount !== null && targetPlan.price_amount > 0;

  let newPriceId: string;

  if (useYearly) {
    const unitAmount = buildYearlyUnitAmount(
      targetPlan.price_amount!,
      billingSettings.yearly_discount_percentage
    );
    const newPrice = await stripe.prices.create({
      currency: targetPlan.currency,
      unit_amount: unitAmount,
      recurring: { interval: "year" },
      ...(targetPlan.stripe_product_id
        ? { product: targetPlan.stripe_product_id }
        : { product_data: { name: targetPlan.name } }),
    });
    newPriceId = newPrice.id;
  } else {
    if (!targetPlan.stripe_price_id) return;
    newPriceId = targetPlan.stripe_price_id;
  }

  await stripe.subscriptions.update(stripeSubscriptionId, {
    items: [
      { id: currentItem.id, deleted: true },
      { price: newPriceId, quantity: 1 },
    ],
    proration_behavior: "none",
    metadata: {
      plan_id: targetPlanId,
      billing_interval: targetInterval,
    },
  });

  await applyDowngradeToSubscription(supabase, stripeSubscriptionId, targetPlanId, targetInterval);
}

export function getGracePeriodEnd(): string {
  const d = new Date();
  d.setDate(d.getDate() + GRACE_PERIOD_DAYS);
  return d.toISOString();
}
