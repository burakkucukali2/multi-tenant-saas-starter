import { stripe } from "@lib/stripe/client";
import {
  ensureCheckoutDefaultPaymentMethod,
  syncCustomerDefaultPaymentMethodService,
} from "@modules/billing/billing-payment-method.service";
import { mapStripePeriod } from "@modules/billing/webhook/stripe-webhook.helpers";
import {
  incrementPromoRedemptions,
  insertPromoCodeRedemption,
  upsertSubscriptionFromCheckoutSession,
} from "@modules/billing/webhook/stripe-webhook-subscription.repository";
import type { BillingWebhookSupabase } from "@modules/billing/webhook/stripe-webhook-supabase";
import { getPromoCodeById } from "@modules/promo/promo.repository";
import { createReferral, markReferralConverted } from "@modules/referral/referral.service";
import type Stripe from "stripe";

export async function processCheckoutSessionCompleted(
  supabase: BillingWebhookSupabase,
  session: Stripe.Checkout.Session
) {
  const workspaceId = session.metadata?.workspace_id;
  const planId = session.metadata?.plan_id;
  const userId = session.metadata?.user_id ?? null;
  const promoCodeId = session.metadata?.promo_code_id || null;
  const billingInterval =
    (session.metadata?.billing_interval as "month" | "year" | undefined) ?? "month";

  if (!workspaceId || !planId) {
    console.error("[STRIPE] Missing metadata", { workspaceId, planId });
    return;
  }

  if (!session.subscription) {
    console.warn("[STRIPE] No subscription yet");
    return;
  }

  const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
  const item = subscription.items.data[0];
  const period = mapStripePeriod(item);

  const { data: upsertedSub, error } = await upsertSubscriptionFromCheckoutSession(supabase, {
    workspace_id: workspaceId,
    plan_id: planId,
    stripe_subscription_id: subscription.id,
    stripe_customer_id: subscription.customer as string,
    status: subscription.status,
    ...period,
    cancel_at_period_end: subscription.cancel_at_period_end,
    trial_end: subscription.trial_end
      ? new Date(subscription.trial_end * 1000).toISOString()
      : null,
    billing_interval: billingInterval,
    metadata: (subscription.metadata ?? {}) as Record<string, string>,
  });

  if (error) {
    console.error("[STRIPE] UPSERT FAILED", error);
    return;
  }

  const customerId = subscription.customer as string;
  await ensureCheckoutDefaultPaymentMethod(customerId, subscription.id);
  await syncCustomerDefaultPaymentMethodService(
    supabase as Parameters<typeof syncCustomerDefaultPaymentMethodService>[0],
    customerId
  );

  if (promoCodeId) {
    const subscriptionRowId =
      typeof upsertedSub?.id === "string" ? upsertedSub.id : null;

    const { error: redemptionError } = await insertPromoCodeRedemption(supabase, {
      promo_code_id: promoCodeId,
      workspace_id: workspaceId,
      user_id: userId,
      subscription_id: subscriptionRowId,
    });

    if (redemptionError) {
      console.error("[STRIPE] Failed to record promo redemption", redemptionError);
    } else {
      await incrementPromoRedemptions(supabase, promoCodeId);
    }

    if (userId) {
      try {
        const promoCode = await getPromoCodeById(supabase, promoCodeId);

        if (promoCode?.referral_owner_user_id) {
          const referral = await createReferral(supabase, {
            promoCodeId,
            referrerUserId: promoCode.referral_owner_user_id,
            referrerWorkspaceId: promoCode.referral_owner_workspace_id ?? null,
            referredUserId: userId,
            referredWorkspaceId: workspaceId,
          });

          if (referral && subscriptionRowId) {
            await markReferralConverted(supabase, {
              referredWorkspaceId: workspaceId,
              subscriptionId: subscriptionRowId,
            });
          }
        }
      } catch (err) {
        console.error("[STRIPE] Failed to create/convert referral", err);
      }
    }
  }
}
