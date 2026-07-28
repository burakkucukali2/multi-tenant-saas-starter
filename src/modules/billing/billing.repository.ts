import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";

import type { BillingSettings, Plan, Subscription } from "./types";

async function updateSubscriptionByStripeId(
  stripeSubscriptionId: string,
  patch: Record<string, unknown>
): Promise<void> {
  const admin = createServiceRoleDatabaseClient();
  const { data, error } = await admin
    .from("subscriptions")
    .update(patch)
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .select("id")
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    throw new Error("subscription_not_updated");
  }
}


export async function getActivePlans(supabase: IDatabaseClient): Promise<Plan[]> {
  const { data, error } = await supabase
    .from("plans")
    .select(
      "id, name, slug, description, name_i18n, description_i18n, billing_model, stripe_price_id, price_amount, currency, interval, features, limits, features_i18n, limits_i18n, yearly_discount_percentage"
    )
    .eq("is_active", true)
    .order("price_amount", { ascending: true, nullsFirst: false });

  if (error) throw error;

  return (data ?? []) as Plan[];
}

const SUBSCRIPTION_FIELDS =
  "id, workspace_id, plan_id, stripe_subscription_id, stripe_customer_id, status, current_period_start, current_period_end, cancel_at_period_end, trial_end, billing_interval, scheduled_plan_id, scheduled_interval, scheduled_change_at, grace_period_ends_at, pending_upgrade_plan_id, pending_upgrade_invoice_id, default_stripe_payment_method_id, last_failed_invoice_id, last_payment_failed_at";

export async function getActiveSubscription(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select(SUBSCRIPTION_FIELDS)
    .eq("workspace_id", workspaceId)
    .in("status", ["active", "trialing", "upgrade_pending", "past_due"])
    .maybeSingle();

  if (error) throw error;

  return data as Subscription | null;
}

export async function getSubscriptionByStripeId(
  supabase: IDatabaseClient,
  stripeSubscriptionId: string
): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from("subscriptions")
    .select(SUBSCRIPTION_FIELDS)
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();

  if (error) throw error;
  return data as Subscription | null;
}

export async function getPlanBySlug(
  supabase: IDatabaseClient,
  slug: string
) {
  const { data, error } = await supabase
    .from("plans")
    .select("id, name, slug, stripe_product_id, stripe_price_id, price_amount, currency, interval, limits, features, billing_model, yearly_discount_percentage")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data as Plan | null;
}

export async function getPlanWithLimits(
  supabase: IDatabaseClient,
  planId: string
) {
  const { data, error } = await supabase
    .from("plans")
    .select("id, name, slug, stripe_product_id, stripe_price_id, price_amount, currency, interval, limits, features, billing_model, yearly_discount_percentage")
    .eq("id", planId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data as Plan | null;
}

export async function getBillingSettings(
  supabase: IDatabaseClient
): Promise<BillingSettings> {
  const { data, error } = await supabase
    .from("billing_settings")
    .select("yearly_discount_percentage")
    .eq("id", "platform")
    .maybeSingle();

  if (error) throw error;

  return {
    yearly_discount_percentage: (data?.yearly_discount_percentage as number | null | undefined) ?? null,
  };
}

export async function getMembershipRole(
  supabase: IDatabaseClient,
  userId: string,
  workspaceId: string
) {
  const { data, error } = await supabase
    .from("memberships")
    .select("role")
    .eq("user_id", userId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (error) throw error;
  return data as { role: string } | null;
}


export type CheckoutPlan = {
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  name: string;
  price_amount: number | null;
  currency: string;
};

export async function getPlanById(
  supabase: IDatabaseClient,
  planId: string
): Promise<CheckoutPlan | null> {
  const { data, error } = await supabase
    .from("plans")
    .select("stripe_product_id, stripe_price_id, name, price_amount, currency")
    .eq("id", planId)
    .eq("is_active", true)
    .single();

  if (error) throw error;
  return data as CheckoutPlan | null;
}

export async function getPlanByStripePrice(
  supabase: IDatabaseClient,
  stripePriceId: string
): Promise<{ id: string } | null> {
  const { data, error } = await supabase
    .from("plans")
    .select("id")
    .eq("stripe_price_id", stripePriceId)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw error;
  return data as { id: string } | null;
}

export async function getWorkspaceBasic(supabase: IDatabaseClient, workspaceId: string) {
  const { data, error } = await supabase
    .from("workspaces")
    .select("name, slug")
    .eq("id", workspaceId)
    .single();

  if (error) throw error;
  return data as { name: string; slug: string } | null;
}

export async function markSubscriptionUpgradePending(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  targetPlanId: string,
  invoiceId: string,
  billingInterval: "month" | "year",
  previousPlanId: string,
  previousBillingInterval: "month" | "year" | null
): Promise<void> {
  const admin = createServiceRoleDatabaseClient();
  const { data: existingRow, error: selectError } = await admin
    .from("subscriptions")
    .select("metadata")
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();

  if (selectError) throw selectError;

  const existingMetadata = (existingRow?.metadata ?? {}) as Record<string, unknown>;

  await updateSubscriptionByStripeId(stripeSubscriptionId, {
    status: "upgrade_pending",
    plan_id: targetPlanId,
    billing_interval: billingInterval,
    pending_upgrade_plan_id: targetPlanId,
    pending_upgrade_invoice_id: invoiceId,
    metadata: {
      ...existingMetadata,
      pre_upgrade_plan_id: previousPlanId,
      pre_upgrade_billing_interval: previousBillingInterval,
    },
  });
}

export async function scheduleSubscriptionDowngrade(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  targetPlanId: string,
  targetInterval: string,
  scheduledAt: string
): Promise<{ applied: boolean }> {
  const admin = createServiceRoleDatabaseClient();
  const { data, error } = await admin
    .from("subscriptions")
    .update({
      scheduled_plan_id: targetPlanId,
      scheduled_interval: targetInterval,
      scheduled_change_at: scheduledAt,
    })
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .is("scheduled_plan_id", null)
    .select("id")
    .maybeSingle();

  if (error) throw error;
  if (data) {
    return { applied: true };
  }

  const { data: row, error: selectError } = await admin
    .from("subscriptions")
    .select("id, scheduled_plan_id")
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();

  if (selectError) throw selectError;
  if (!row) {
    throw new Error("subscription_not_updated");
  }
  if (row.scheduled_plan_id) {
    return { applied: false };
  }
  throw new Error("subscription_not_updated");
}

export async function setSubscriptionCancelAtPeriodEnd(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  cancelAtPeriodEnd: boolean
): Promise<void> {
  await updateSubscriptionByStripeId(stripeSubscriptionId, {
    cancel_at_period_end: cancelAtPeriodEnd,
  });
}

export async function resumeSubscription(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string
): Promise<void> {
  await updateSubscriptionByStripeId(stripeSubscriptionId, {
    cancel_at_period_end: false,
    scheduled_plan_id: null,
    scheduled_interval: null,
    scheduled_change_at: null,
  });
}

export async function syncSubscription(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  update: Record<string, unknown>
): Promise<void> {
  await updateSubscriptionByStripeId(stripeSubscriptionId, update);
}

export async function applyDowngradeToSubscription(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  planId: string,
  billingInterval: string
): Promise<void> {
  await updateSubscriptionByStripeId(stripeSubscriptionId, {
    plan_id: planId,
    billing_interval: billingInterval,
    scheduled_plan_id: null,
    scheduled_interval: null,
    scheduled_change_at: null,
  });
}

export async function updateSubscriptionPaymentMethod(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  paymentMethodId: string | null
): Promise<void> {
  await updateSubscriptionByStripeId(stripeSubscriptionId, {
    default_stripe_payment_method_id: paymentMethodId,
  });
}

export async function recordSubscriptionPaymentFailure(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string,
  invoiceId: string,
  failedAt: string
): Promise<void> {
  await updateSubscriptionByStripeId(stripeSubscriptionId, {
    last_failed_invoice_id: invoiceId,
    last_payment_failed_at: failedAt,
  });
}

export async function clearSubscriptionPaymentFailure(
  _supabase: IDatabaseClient,
  stripeSubscriptionId: string
): Promise<void> {
  await updateSubscriptionByStripeId(stripeSubscriptionId, {
    last_failed_invoice_id: null,
    last_payment_failed_at: null,
  });
}
