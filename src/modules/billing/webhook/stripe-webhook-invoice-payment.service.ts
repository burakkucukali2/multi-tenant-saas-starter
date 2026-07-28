import { stripe } from "@lib/stripe/client";
import {
  applyScheduledDowngradeService,
  getGracePeriodEnd,
} from "@modules/billing/billing-plan-change.service";
import { getBillingSettings } from "@modules/billing/billing.repository";
import { shouldApplyScheduledDowngrade } from "@modules/billing/plan-change-direction";
import {
  buildInvoicePaidPendingUpgradeActivationPatch,
  buildInvoicePaidRegularActivePatch,
  buildInvoicePaymentFailedPastDuePatch,
  buildInvoicePaymentFailedPendingUpgradeRollbackPatch,
  buildInvoiceVoidedClearsPendingUpgradePatch,
} from "./stripe-webhook-invoice-state";
import {
  findSubscriptionForInvoicePaymentFailed,
  findSubscriptionRowForInvoicePaidByPendingUpgradeInvoiceId,
  findSubscriptionRowForInvoicePaidByStripeSubscriptionId,
  findSubscriptionScheduledFieldsByStripeSubscriptionId,
  findSubscriptionStripeIdByPendingUpgradeInvoiceId,
  type SubscriptionInvoicePaidRow,
  updateSubscriptionByStripeSubscriptionId,
  updateSubscriptionByStripeSubscriptionIdReturningInvoicePaidFields,
} from "@modules/billing/webhook/stripe-webhook-subscription.repository";
import { mapStripePeriod } from "@modules/billing/webhook/stripe-webhook.helpers";
import type { BillingWebhookSupabase } from "@modules/billing/webhook/stripe-webhook-supabase";
import { markReferralConverted } from "@modules/referral/referral.service";
import type Stripe from "stripe";

export function extractSubscriptionIdFromInvoice(invoice: Stripe.Invoice): string | undefined {
  if (invoice.parent?.type === "subscription_details") {
    const sub = invoice.parent.subscription_details?.subscription;
    if (typeof sub === "string") return sub;
    if (sub && typeof sub === "object") return (sub as Stripe.Subscription).id;
  }
  return undefined;
}

export async function processInvoicePaid(
  supabase: BillingWebhookSupabase,
  invoice: Stripe.Invoice
) {
  const stripeSubscriptionId = extractSubscriptionIdFromInvoice(invoice);
  const invoiceId = invoice.id;

  if (!stripeSubscriptionId && !invoiceId) {
    console.warn("[STRIPE] invoice.paid: no subscription id or invoice id, skipping");
    return;
  }

  let existingRow: SubscriptionInvoicePaidRow | null = null;

  if (stripeSubscriptionId) {
    const { data } = await findSubscriptionRowForInvoicePaidByStripeSubscriptionId(
      supabase,
      stripeSubscriptionId
    );
    existingRow = data;
  }

  if (!existingRow && invoiceId) {
    const { data } = await findSubscriptionRowForInvoicePaidByPendingUpgradeInvoiceId(
      supabase,
      invoiceId
    );
    existingRow = data;
  }

  if (!existingRow) {
    console.warn("[STRIPE] invoice.paid: no matching subscription row found", {
      stripeSubscriptionId,
      invoiceId,
    });
    return;
  }

  const resolvedStripeSubId = stripeSubscriptionId ?? existingRow.stripe_subscription_id;

  if (existingRow.pending_upgrade_plan_id && existingRow.pending_upgrade_invoice_id === invoiceId) {
    const stripeSubscription = await stripe.subscriptions.retrieve(resolvedStripeSubId);
    const item = stripeSubscription.items.data[0];
    const period = mapStripePeriod(item);
    const billingInterval =
      (stripeSubscription.metadata?.billing_interval as "month" | "year" | undefined) ??
      (existingRow.billing_interval as "month" | "year" | null) ??
      "month";

    const patch = buildInvoicePaidPendingUpgradeActivationPatch({
      pendingPlanId: existingRow.pending_upgrade_plan_id,
      billingInterval,
      period,
    });

    await updateSubscriptionByStripeSubscriptionId(supabase, resolvedStripeSubId, patch);

    console.log("[STRIPE] invoice.paid: pending upgrade activated", {
      resolvedStripeSubId,
      newPlanId: existingRow.pending_upgrade_plan_id,
    });

    return;
  }

  const stripeSubscription = await stripe.subscriptions.retrieve(resolvedStripeSubId);
  const item = stripeSubscription.items.data[0];
  const period = mapStripePeriod(item);
  const workspaceId = stripeSubscription.metadata?.workspace_id;

  const activePatch = buildInvoicePaidRegularActivePatch(period);

  const { data: updatedSub } =
    await updateSubscriptionByStripeSubscriptionIdReturningInvoicePaidFields(
      supabase,
      resolvedStripeSubId,
      activePatch
    );

  const resolvedWorkspaceId = updatedSub?.workspace_id ?? workspaceId;
  let subscriptionDbId = updatedSub?.id ?? null;

  if (!subscriptionDbId) {
    const { data: fallbackSub } = await findSubscriptionScheduledFieldsByStripeSubscriptionId(
      supabase,
      resolvedStripeSubId
    );
    subscriptionDbId = fallbackSub?.id ?? null;
  }

  const scheduledPlanId = updatedSub?.scheduled_plan_id ?? null;
  const scheduledInterval = (updatedSub?.scheduled_interval as "month" | "year" | null) ?? null;
  const scheduledChangeAt = updatedSub?.scheduled_change_at ?? null;

  if (
    scheduledPlanId &&
    resolvedWorkspaceId &&
    shouldApplyScheduledDowngrade(invoice, scheduledChangeAt)
  ) {
    console.log("[STRIPE] invoice.paid: applying scheduled downgrade", {
      resolvedStripeSubId,
      scheduledPlanId,
    });

    try {
      const billingSettings = await getBillingSettings(
        supabase as Parameters<typeof getBillingSettings>[0]
      );
      await applyScheduledDowngradeService(
        supabase as Parameters<typeof applyScheduledDowngradeService>[0],
        resolvedStripeSubId,
        scheduledPlanId,
        scheduledInterval ?? "month",
        billingSettings
      );
    } catch (err) {
      console.error("[STRIPE] invoice.paid: failed to apply scheduled downgrade", err);
    }
  }

  if (!resolvedWorkspaceId) return;

  if (!subscriptionDbId) {
    console.warn("[STRIPE] invoice.paid: no DB row yet, referral conversion deferred", {
      stripeSubscriptionId,
    });
    return;
  }

  try {
    await markReferralConverted(supabase, {
      referredWorkspaceId: resolvedWorkspaceId,
      subscriptionId: subscriptionDbId,
    });
  } catch (err) {
    console.error("[STRIPE] invoice.paid: failed to mark referral converted", err);
  }
}

function extractSubscriptionIdForInvoicePaymentFailed(invoice: Stripe.Invoice): string | undefined {
  return invoice.parent?.type === "subscription_details"
    ? (invoice.parent.subscription_details?.subscription as string | undefined)
    : undefined;
}

export async function processInvoicePaymentFailed(
  supabase: BillingWebhookSupabase,
  invoice: Stripe.Invoice
) {
  const subscriptionId = extractSubscriptionIdForInvoicePaymentFailed(invoice);

  if (!subscriptionId) return;

  const { data: existingRow } = await findSubscriptionForInvoicePaymentFailed(
    supabase,
    subscriptionId
  );

  if (
    existingRow?.pending_upgrade_plan_id &&
    existingRow?.pending_upgrade_invoice_id === invoice.id
  ) {
    const metadata = existingRow.metadata ?? {};
    const previousPlanId =
      typeof metadata.pre_upgrade_plan_id === "string" ? metadata.pre_upgrade_plan_id : null;
    const previousInterval =
      metadata.pre_upgrade_billing_interval === "month" ||
      metadata.pre_upgrade_billing_interval === "year"
        ? metadata.pre_upgrade_billing_interval
        : null;

    const patch = buildInvoicePaymentFailedPendingUpgradeRollbackPatch({
      invoiceId: invoice.id,
      metadata,
      previousPlanId,
      previousInterval,
    });

    await updateSubscriptionByStripeSubscriptionId(supabase, subscriptionId, patch);

    console.log("[STRIPE] invoice.payment_failed: pending upgrade cleared, plan unchanged", {
      subscriptionId,
    });
    return;
  }

  const gracePeriodEnd = getGracePeriodEnd();
  const pastDuePatch = buildInvoicePaymentFailedPastDuePatch({
    invoiceId: invoice.id,
    gracePeriodEnd,
  });

  await updateSubscriptionByStripeSubscriptionId(supabase, subscriptionId, pastDuePatch);

  console.log("[STRIPE] invoice.payment_failed: grace period set", {
    subscriptionId,
    gracePeriodEnd,
  });
}

export async function processInvoiceFinalized(invoice: Stripe.Invoice) {
  if (!invoice.id) return;
  console.log("[STRIPE] invoice.finalized", { invoiceId: invoice.id });
}

export async function processInvoiceVoided(
  supabase: BillingWebhookSupabase,
  invoice: Stripe.Invoice
) {
  if (!invoice.id) return;

  const { data: existingRow } = await findSubscriptionStripeIdByPendingUpgradeInvoiceId(
    supabase,
    invoice.id
  );

  if (!existingRow) return;

  const patch = buildInvoiceVoidedClearsPendingUpgradePatch();

  await updateSubscriptionByStripeSubscriptionId(
    supabase,
    existingRow.stripe_subscription_id,
    patch
  );

  console.log("[STRIPE] invoice.voided: pending upgrade invoice cleared", {
    invoiceId: invoice.id,
    subscriptionId: existingRow.stripe_subscription_id,
  });
}
