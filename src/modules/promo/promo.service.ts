import { PROMO_MESSAGES, PromoCodeError } from "@modules/promo/promo.errors";
import {
  getPromoCodeByCode,
  getRedemptionByWorkspace,
  incrementPromoCodeRedemptions,
  insertPromoCode,
  insertPromoCodeRedemption,
  updatePromoCodeActive,
  updatePromoCodeReferralOwner,
} from "@modules/promo/promo.repository";
import { isExpired, normalizePromoCode, validatePromoCodeFormat } from "@modules/promo/promo.utils";
import type {
  CreatePromoCodeInput,
  PromoCode,
  PromoCodeRedemption,
  PromoValidationResult,
} from "@modules/promo/types";
import type { IDatabaseClient } from "@services/interfaces/database";

import { stripe } from "@lib/stripe/client";
import { createStripeCoupon } from "@lib/stripe/coupons";

export async function validatePromoCode(
  supabase: IDatabaseClient,
  code: string,
  workspaceId?: string
): Promise<PromoValidationResult> {
  const promoCode = await getPromoCodeByCode(supabase, code);

  if (!promoCode) {
    return { valid: false, reason: PROMO_MESSAGES.NOT_FOUND };
  }

  if (!promoCode.is_active) {
    return { valid: false, reason: PROMO_MESSAGES.INACTIVE };
  }

  if (isExpired(promoCode.expires_at)) {
    return { valid: false, reason: PROMO_MESSAGES.EXPIRED };
  }

  if (
    promoCode.max_redemptions !== null &&
    promoCode.current_redemptions >= promoCode.max_redemptions
  ) {
    return { valid: false, reason: PROMO_MESSAGES.LIMIT_REACHED };
  }

  if (workspaceId) {
    const existing = await getRedemptionByWorkspace(supabase, promoCode.id, workspaceId);
    if (existing) {
      return { valid: false, reason: PROMO_MESSAGES.ALREADY_USED };
    }
  }

  return { valid: true, promoCode };
}

export async function getPromoCodeService(
  supabase: IDatabaseClient,
  code: string
): Promise<PromoCode | null> {
  return getPromoCodeByCode(supabase, code);
}

export async function createPromoCodeService(
  supabase: IDatabaseClient,
  input: CreatePromoCodeInput,
  createdBy: string
): Promise<PromoCode> {
  const normalizedCode = normalizePromoCode(input.code);
  validatePromoCodeFormat(normalizedCode);

  const existing = await getPromoCodeByCode(supabase, normalizedCode);
  if (existing) {
    throw new PromoCodeError("DUPLICATE_CODE", PROMO_MESSAGES.DUPLICATE_CODE(normalizedCode));
  }

  let stripeCouponId: string | null = null;
  let stripePromotionCodeId: string | null = null;

  try {
    const result = await createStripeCoupon({
      name: normalizedCode,
      discountType: input.discount_type,
      discountValue: input.discount_value,
      maxRedemptions: input.max_redemptions ?? null,
      expiresAt: input.expires_at ?? null,
    });
    stripeCouponId = result.couponId;
    stripePromotionCodeId = result.promotionCodeId;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new PromoCodeError("STRIPE_CREATE_FAILED", PROMO_MESSAGES.STRIPE_CREATE_FAILED(msg));
  }

  try {
    return await insertPromoCode(supabase, {
      code: normalizedCode,
      discount_type: input.discount_type,
      discount_value: input.discount_value,
      stripe_coupon_id: stripeCouponId,
      stripe_promotion_code_id: stripePromotionCodeId,
      max_redemptions: input.max_redemptions ?? null,
      expires_at: input.expires_at ?? null,
      referral_owner_user_id: input.referral_owner_user_id ?? null,
      referral_owner_workspace_id: input.referral_owner_workspace_id ?? null,
      created_by: createdBy,
    });
  } catch (err: unknown) {
    if (stripeCouponId) {
      try {
        await stripe.coupons.del(stripeCouponId);
      } catch {
        console.error(`[promo] Stripe rollback failed for coupon ${stripeCouponId}`);
      }
    }
    const msg = err instanceof Error ? err.message : String(err);
    throw new PromoCodeError("DB_INSERT_FAILED", PROMO_MESSAGES.DB_INSERT_FAILED(msg));
  }
}

export async function updatePromoCodeReferralOwnerService(
  supabase: IDatabaseClient,
  id: string,
  referralOwnerUserId: string | null,
  referralOwnerWorkspaceId: string | null
): Promise<PromoCode> {
  return updatePromoCodeReferralOwner(supabase, id, referralOwnerUserId, referralOwnerWorkspaceId);
}

export async function deactivatePromoCodeService(
  supabase: IDatabaseClient,
  id: string
): Promise<void> {
  await updatePromoCodeActive(supabase, id, false);
}

export async function reactivatePromoCodeService(
  supabase: IDatabaseClient,
  id: string
): Promise<void> {
  await updatePromoCodeActive(supabase, id, true);
}

export async function recordPromoCodeRedemption(
  supabase: IDatabaseClient,
  params: {
    promoCodeId: string;
    workspaceId: string;
    userId: string | null;
    subscriptionId: string | null;
  }
): Promise<PromoCodeRedemption> {
  let redemption: PromoCodeRedemption;

  try {
    redemption = await insertPromoCodeRedemption(supabase, {
      promo_code_id: params.promoCodeId,
      workspace_id: params.workspaceId,
      user_id: params.userId,
      subscription_id: params.subscriptionId,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    // Unique constraint violation → already redeemed by this workspace.
    if (msg.includes("unique") || msg.includes("duplicate")) {
      throw new PromoCodeError("ALREADY_USED", PROMO_MESSAGES.ALREADY_USED);
    }
    throw new PromoCodeError("REDEMPTION_FAILED", PROMO_MESSAGES.REDEMPTION_FAILED(msg));
  }

  try {
    await incrementPromoCodeRedemptions(supabase, params.promoCodeId);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new PromoCodeError("REDEMPTION_FAILED", PROMO_MESSAGES.REDEMPTION_FAILED(msg));
  }

  return redemption;
}
