import { stripe } from "@lib/stripe/client";
import Stripe from "stripe";

type CheckoutSessionCreateParams = NonNullable<Parameters<typeof stripe.checkout.sessions.create>[0]>;

export type CreateStripeCouponParams = {
  name: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  currency?: string;
  maxRedemptions?: number | null;
  expiresAt?: string | null;
};

export type StripeCouponResult = {
  couponId: string;
  promotionCodeId: string | null;
  promotionCode: string | null;
};

export async function createStripeCoupon(
  params: CreateStripeCouponParams
): Promise<StripeCouponResult> {
  const couponParams: Stripe.CouponCreateParams = {
    name: params.name,
    ...(params.discountType === "percentage"
      ? { percent_off: params.discountValue }
      : { amount_off: params.discountValue, currency: params.currency ?? "usd" }),
    duration: "once",
  };

  if (params.maxRedemptions) {
    couponParams.max_redemptions = params.maxRedemptions;
  }

  if (params.expiresAt) {
    couponParams.redeem_by = Math.floor(new Date(params.expiresAt).getTime() / 1000);
  }

  const coupon = await stripe.coupons.create(couponParams);

  // Create a Stripe Promotion Code so users can enter the human-readable code at checkout.
  // API version 2026-03-25.dahlia uses `promotion: { type, coupon }` instead of top-level `coupon`.
  const promotionCode = await stripe.promotionCodes.create({
    promotion: { type: "coupon", coupon: coupon.id },
    code: params.name,
    ...(params.maxRedemptions ? { max_redemptions: params.maxRedemptions } : {}),
    ...(params.expiresAt
      ? { expires_at: Math.floor(new Date(params.expiresAt).getTime() / 1000) }
      : {}),
  });

  return {
    couponId: coupon.id,
    promotionCodeId: promotionCode.id,
    promotionCode: promotionCode.code,
  };
}

export async function applyStripeCouponToCheckout(
  sessionParams: CheckoutSessionCreateParams,
  stripeCouponId: string
): Promise<CheckoutSessionCreateParams> {
  // Stripe rejects requests that have both `discounts` and `allow_promotion_codes` present,
  // even when allow_promotion_codes is false. Must omit it entirely.
  const { allow_promotion_codes, ...rest } = sessionParams;
  void allow_promotion_codes;
  return {
    ...rest,
    discounts: [{ coupon: stripeCouponId }],
  };
}
