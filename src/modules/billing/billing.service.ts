import { AppError } from "@lib/app-error";
import { assertWorkspacePermission } from "@lib/rbac/workspace-authorization";
import { Role } from "@lib/rbac/types";
import { User } from "@lib/server/types";
import { stripe } from "@lib/stripe/client";
import { applyStripeCouponToCheckout } from "@lib/stripe/coupons";
import {
  getActivePlans,
  getActiveSubscription,
  getBillingSettings,
  getMembershipRole,
  getPlanById,
  getWorkspaceBasic,
} from "@modules/billing/billing.repository";
import { validatePromoCode } from "@modules/promo/promo.service";
import { getMembershipByUserAndWorkspace } from "@modules/workspace/membership/membership.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

export async function getActiveSubscriptionService(
  supabase: IDatabaseClient,
  workspaceId: string
) {
  return getActiveSubscription(supabase, workspaceId);
}

export async function getActivePlansService(supabase: IDatabaseClient) {
  return getActivePlans(supabase);
}

export async function getBillingSettingsService(supabase: IDatabaseClient) {
  return getBillingSettings(supabase);
}

export async function getWorkspaceSubscriptionService(
  supabase: IDatabaseClient,
  userId: string,
  workspaceId: string
) {
  const membership = await getMembershipByUserAndWorkspace(supabase, userId, workspaceId);

  if (!membership) {
    throw new AppError("Forbidden", 403);
  }

  assertWorkspacePermission(membership.role as Role, "workspace:manageBilling");

  return getActiveSubscription(supabase, workspaceId);
}

function mapStripeCouponError(err: unknown): AppError | null {
  if (err instanceof AppError) return err;
  const code = (err as { code?: string }).code;
  if (code === "coupon_expired") {
    return new AppError("This promo code has expired and can no longer be applied.", 400);
  }
  if (code === "coupon_not_found" || code === "resource_missing") {
    return new AppError("This promo code is no longer valid.", 400);
  }
  return null;
}

export async function createCheckoutSessionService(
  supabase: IDatabaseClient,
  user: User,
  workspaceId: string,
  planId: string,
  promoCode?: string,
  billingInterval?: "month" | "year"
) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  const membership = await getMembershipRole(supabase, user.id, workspaceId);

  if (!membership) {
    throw new AppError("Forbidden", 403);
  }

  const role = membership.role as Role;

  assertWorkspacePermission(role, "workspace:manageBilling");

  const [existingSubscription, plan, workspace, billingSettings] = await Promise.all([
    getActiveSubscription(supabase, workspaceId),
    getPlanById(supabase, planId),
    getWorkspaceBasic(supabase, workspaceId),
    getBillingSettings(supabase),
  ]);

  if (existingSubscription) {
    throw new AppError("Workspace already has an active subscription", 409);
  }

  if (!plan) {
    throw new AppError("Plan not found", 404);
  }

  const yearlyDiscount = billingSettings.yearly_discount_percentage;
  const planPriceAmount = plan.price_amount;
  const useYearlyBilling =
    billingInterval === "year" &&
    planPriceAmount !== null &&
    planPriceAmount > 0 &&
    yearlyDiscount !== null &&
    yearlyDiscount > 0;

  if (!useYearlyBilling && !plan.stripe_price_id) {
    throw new AppError("Plan not found", 404);
  }

  if (!workspace) {
    throw new AppError("Workspace not found", 404);
  }

  // Validate promo code if provided, then attach coupon to checkout.
  let resolvedPromoCode: { id: string; stripe_coupon_id: string | null } | null = null;

  if (promoCode) {
    const validation = await validatePromoCode(supabase, promoCode, workspaceId);
    if (!validation.valid) {
      throw new AppError(validation.reason, 400);
    }

    // Verify the Stripe coupon is still valid before building the session.
    // Our DB expiry check may lag behind Stripe's own redeem_by enforcement.
    if (validation.promoCode.stripe_coupon_id) {
      try {
        const stripeCoupon = await stripe.coupons.retrieve(validation.promoCode.stripe_coupon_id);
        if (!stripeCoupon.valid) {
          throw new AppError("This promo code has expired and can no longer be applied.", 400);
        }
      } catch (err) {
        const mapped = mapStripeCouponError(err);
        if (mapped) throw mapped;
        throw err;
      }
    }

    // Always store the promo code ID - needed for referral tracking even when
    // there is no Stripe coupon attached (e.g. referral-only codes).
    resolvedPromoCode = {
      id: validation.promoCode.id,
      stripe_coupon_id: validation.promoCode.stripe_coupon_id,
    };
  }

  try {
    const lineItems: NonNullable<
      NonNullable<Parameters<typeof stripe.checkout.sessions.create>[0]>["line_items"]
    > = [
      useYearlyBilling
        ? {
            price_data: {
              currency: plan.currency,
              ...(plan.stripe_product_id
                ? { product: plan.stripe_product_id }
                : { product_data: { name: plan.name } }),
              recurring: { interval: "year" },
              unit_amount: Math.round(planPriceAmount * (1 - yearlyDiscount / 100)) * 12,
            },
            quantity: 1,
          }
        : {
            price: plan.stripe_price_id!,
            quantity: 1,
          },
    ];

    let sessionParams: Parameters<typeof stripe.checkout.sessions.create>[0] = {
      mode: "subscription",
      line_items: lineItems,
      payment_method_collection: "always",
      metadata: {
        workspace_id: workspaceId,
        plan_id: planId,
        user_id: user.id,
        billing_interval: useYearlyBilling ? "year" : "month",
        yearly_discount_percentage: useYearlyBilling ? String(yearlyDiscount) : "",
        // Stored so the webhook can record the redemption after payment.
        promo_code_id: resolvedPromoCode?.id ?? "",
      },
      subscription_data: {
        metadata: {
          workspace_id: workspaceId,
          plan_id: planId,
          billing_interval: useYearlyBilling ? "year" : "month",
          yearly_discount_percentage: useYearlyBilling ? String(yearlyDiscount) : "",
          promo_code_id: resolvedPromoCode?.id ?? "",
        },
      },
      success_url: `${appUrl}/workspaces/${workspace.slug}/settings/billing?checkout=success`,
      cancel_url: `${appUrl}/workspaces/${workspace.slug}/settings/billing?checkout=canceled`,
      customer_email: user.email!,
    };

    if (resolvedPromoCode?.stripe_coupon_id) {
      sessionParams = await applyStripeCouponToCheckout(
        sessionParams,
        resolvedPromoCode.stripe_coupon_id
      );
    } else {
      // Allow Stripe-native promotion codes when no coupon is attached.
      sessionParams.allow_promotion_codes = true;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    if (!session.url) {
      throw new AppError("Failed to create checkout session", 500);
    }

    return session.url;
  } catch (err) {
    const mapped = mapStripeCouponError(err);
    if (mapped) throw mapped;
    console.error("Stripe error:", err);
    throw new AppError("Failed to create checkout session", 500);
  }
}
