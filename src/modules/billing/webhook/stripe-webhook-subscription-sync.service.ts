import { getPlanByStripePrice } from "@modules/billing/billing.repository";
import { mapStripePeriod } from "@modules/billing/webhook/stripe-webhook.helpers";
import {
  findSubscriptionCancelAtPeriodEndForDeleted,
  findSubscriptionForSubscriptionUpdated,
  updateSubscriptionByStripeSubscriptionId,
} from "@modules/billing/webhook/stripe-webhook-subscription.repository";
import {
  isStaleStripeSubscriptionEvent,
  withStripeEventOrderingMetadata,
} from "@modules/billing/webhook/stripe-webhook-event-ordering";
import {
  buildSubscriptionDeletedPatch,
  computeSubscriptionUpdatedWebhookPatch,
  isEnterpriseCustomPrice,
  resolveDeletedSubscriptionStatus,
} from "@modules/billing/webhook/stripe-webhook-subscription-sync-state";
import type { BillingWebhookSupabase } from "@modules/billing/webhook/stripe-webhook-supabase";
import type Stripe from "stripe";

export async function processCustomerSubscriptionUpdated(
  supabase: BillingWebhookSupabase,
  subscription: Stripe.Subscription,
  eventCreatedAt: number
) {
  const item = subscription.items.data[0];
  const period = mapStripePeriod(item);
  const stripePriceId = item?.price?.id ?? null;

  const { data: existingRow } = await findSubscriptionForSubscriptionUpdated(
    supabase,
    subscription.id
  );

  if (!existingRow) {
    return;
  }

  if (isStaleStripeSubscriptionEvent(existingRow.metadata, eventCreatedAt)) {
    return;
  }

  const planFromStripePrice =
    stripePriceId && !isEnterpriseCustomPrice(item?.price ?? null)
      ? await getPlanByStripePrice(
          supabase as Parameters<typeof getPlanByStripePrice>[0],
          stripePriceId
        )
      : null;

  const patch = computeSubscriptionUpdatedWebhookPatch({
    existingRow,
    subscription,
    period,
    stripePriceId,
    item,
    planFromStripePrice,
  });

  await updateSubscriptionByStripeSubscriptionId(supabase, subscription.id, {
    ...patch,
    metadata: withStripeEventOrderingMetadata(existingRow.metadata, eventCreatedAt),
  });
}

export async function processCustomerSubscriptionDeleted(
  supabase: BillingWebhookSupabase,
  subscription: Stripe.Subscription,
  eventCreatedAt: number
) {
  const { data: existingRow } = await findSubscriptionCancelAtPeriodEndForDeleted(
    supabase,
    subscription.id
  );

  if (!existingRow) {
    return;
  }

  if (isStaleStripeSubscriptionEvent(existingRow.metadata, eventCreatedAt)) {
    return;
  }

  const nextStatus = resolveDeletedSubscriptionStatus({
    dbCancelAtPeriodEnd: existingRow.cancel_at_period_end,
    stripeCancelAtPeriodEnd: subscription.cancel_at_period_end,
  });

  const patch = buildSubscriptionDeletedPatch(nextStatus);

  await updateSubscriptionByStripeSubscriptionId(supabase, subscription.id, {
    ...patch,
    metadata: withStripeEventOrderingMetadata(existingRow.metadata, eventCreatedAt),
  });
}
