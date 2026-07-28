import type { BillingWebhookSupabase } from "@modules/billing/webhook/stripe-webhook-supabase";
import type { DatabaseResult } from "@services/interfaces/types";

export type SubscriptionInvoicePaidRow = {
  id: string;
  workspace_id: string;
  stripe_subscription_id: string;
  scheduled_plan_id: string | null;
  scheduled_interval: string | null;
  pending_upgrade_plan_id: string | null;
  pending_upgrade_invoice_id: string | null;
  billing_interval: string | null;
};

export type SubscriptionInvoicePaidUpdatedRow = {
  id: string;
  workspace_id: string;
  scheduled_plan_id: string | null;
  scheduled_interval: string | null;
  scheduled_change_at: string | null;
};

export type SubscriptionScheduledFieldsRow = {
  id: string;
  scheduled_plan_id: string | null;
  scheduled_interval: string | null;
  scheduled_change_at: string | null;
};

export type SubscriptionPaymentFailedRow = {
  pending_upgrade_plan_id: string | null;
  pending_upgrade_invoice_id: string | null;
  plan_id: string;
  billing_interval: string | null;
  metadata: Record<string, unknown> | null;
};

export type SubscriptionUpdatedRow = {
  pending_upgrade_plan_id: string | null;
  pending_upgrade_invoice_id: string | null;
  plan_id: string;
  billing_interval: string | null;
  status: string;
  metadata: Record<string, unknown> | null;
};

export type SubscriptionCancelAtPeriodEndRow = {
  cancel_at_period_end: boolean;
  metadata: Record<string, unknown> | null;
};

export type SubscriptionStripeIdRow = {
  stripe_subscription_id: string;
  pending_upgrade_invoice_id: string | null;
};

function asDatabaseResult<T>(result: DatabaseResult<Record<string, unknown>>): DatabaseResult<T> {
  return result as DatabaseResult<T>;
}

const INVOICE_PAID_SELECT =
  "id, workspace_id, stripe_subscription_id, scheduled_plan_id, scheduled_interval, pending_upgrade_plan_id, pending_upgrade_invoice_id, billing_interval";

const PAYMENT_FAILED_SELECT =
  "pending_upgrade_plan_id, pending_upgrade_invoice_id, plan_id, billing_interval, metadata";

const SUBSCRIPTION_UPDATED_SELECT =
  "pending_upgrade_plan_id, pending_upgrade_invoice_id, plan_id, billing_interval, status, metadata";

export async function findSubscriptionRowForInvoicePaidByStripeSubscriptionId(
  supabase: BillingWebhookSupabase,
  stripeSubscriptionId: string
): Promise<DatabaseResult<SubscriptionInvoicePaidRow>> {
  const result = await supabase
    .from("subscriptions")
    .select(INVOICE_PAID_SELECT)
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();
  return asDatabaseResult<SubscriptionInvoicePaidRow>(result);
}

export async function findSubscriptionRowForInvoicePaidByPendingUpgradeInvoiceId(
  supabase: BillingWebhookSupabase,
  invoiceId: string
): Promise<DatabaseResult<SubscriptionInvoicePaidRow>> {
  const result = await supabase
    .from("subscriptions")
    .select(INVOICE_PAID_SELECT)
    .eq("pending_upgrade_invoice_id", invoiceId)
    .maybeSingle();
  return asDatabaseResult<SubscriptionInvoicePaidRow>(result);
}

export async function updateSubscriptionByStripeSubscriptionId(
  supabase: BillingWebhookSupabase,
  stripeSubscriptionId: string,
  patch: Record<string, unknown>
) {
  return supabase
    .from("subscriptions")
    .update(patch)
    .eq("stripe_subscription_id", stripeSubscriptionId);
}

export async function updateSubscriptionByStripeSubscriptionIdReturningInvoicePaidFields(
  supabase: BillingWebhookSupabase,
  stripeSubscriptionId: string,
  patch: Record<string, unknown>
): Promise<DatabaseResult<SubscriptionInvoicePaidUpdatedRow>> {
  const result = await supabase
    .from("subscriptions")
    .update(patch)
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .select("id, workspace_id, scheduled_plan_id, scheduled_interval, scheduled_change_at")
    .maybeSingle();
  return asDatabaseResult<SubscriptionInvoicePaidUpdatedRow>(result);
}

export async function findSubscriptionScheduledFieldsByStripeSubscriptionId(
  supabase: BillingWebhookSupabase,
  stripeSubscriptionId: string
): Promise<DatabaseResult<SubscriptionScheduledFieldsRow>> {
  const result = await supabase
    .from("subscriptions")
    .select("id, scheduled_plan_id, scheduled_interval, scheduled_change_at")
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();
  return asDatabaseResult<SubscriptionScheduledFieldsRow>(result);
}

export async function upsertSubscriptionFromCheckoutSession(
  supabase: BillingWebhookSupabase,
  row: {
    workspace_id: string;
    plan_id: string;
    stripe_subscription_id: string;
    stripe_customer_id: string;
    status: string;
    current_period_start: string;
    current_period_end: string;
    cancel_at_period_end: boolean;
    trial_end: string | null;
    billing_interval: string;
    metadata: Record<string, string>;
  }
) {
  return supabase
    .from("subscriptions")
    .upsert(row, { onConflict: "stripe_subscription_id" })
    .select("id")
    .maybeSingle();
}

export async function insertPromoCodeRedemption(
  supabase: BillingWebhookSupabase,
  row: {
    promo_code_id: string;
    workspace_id: string;
    user_id: string | null;
    subscription_id: string | null;
  }
) {
  return supabase.from("promo_code_redemptions").insert(row).select("id").maybeSingle();
}

export async function incrementPromoRedemptions(supabase: BillingWebhookSupabase, promoId: string) {
  return supabase.rpc("increment_promo_redemptions", { promo_id: promoId });
}

export async function findSubscriptionForInvoicePaymentFailed(
  supabase: BillingWebhookSupabase,
  stripeSubscriptionId: string
): Promise<DatabaseResult<SubscriptionPaymentFailedRow>> {
  const result = await supabase
    .from("subscriptions")
    .select(PAYMENT_FAILED_SELECT)
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();
  return asDatabaseResult<SubscriptionPaymentFailedRow>(result);
}

export async function findSubscriptionForSubscriptionUpdated(
  supabase: BillingWebhookSupabase,
  stripeSubscriptionId: string
): Promise<DatabaseResult<SubscriptionUpdatedRow>> {
  const result = await supabase
    .from("subscriptions")
    .select(SUBSCRIPTION_UPDATED_SELECT)
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();
  return asDatabaseResult<SubscriptionUpdatedRow>(result);
}

export async function findSubscriptionCancelAtPeriodEndForDeleted(
  supabase: BillingWebhookSupabase,
  stripeSubscriptionId: string
): Promise<DatabaseResult<SubscriptionCancelAtPeriodEndRow>> {
  const result = await supabase
    .from("subscriptions")
    .select("cancel_at_period_end, metadata")
    .eq("stripe_subscription_id", stripeSubscriptionId)
    .maybeSingle();
  return asDatabaseResult<SubscriptionCancelAtPeriodEndRow>(result);
}

export async function findSubscriptionStripeIdByPendingUpgradeInvoiceId(
  supabase: BillingWebhookSupabase,
  invoiceId: string
): Promise<DatabaseResult<SubscriptionStripeIdRow>> {
  const result = await supabase
    .from("subscriptions")
    .select("stripe_subscription_id, pending_upgrade_invoice_id")
    .eq("pending_upgrade_invoice_id", invoiceId)
    .maybeSingle();
  return asDatabaseResult<SubscriptionStripeIdRow>(result);
}
