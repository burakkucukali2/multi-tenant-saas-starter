export type DiscountType = "percentage" | "fixed";

export type PromoCode = {
  id: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  stripe_coupon_id: string | null;
  stripe_promotion_code_id: string | null;
  max_redemptions: number | null;
  current_redemptions: number;
  expires_at: string | null;
  is_active: boolean;
  referral_owner_user_id: string | null;
  referral_owner_workspace_id: string | null;
  created_by: string | null;
  created_at: string;
};

export type PromoCodeRedemption = {
  id: string;
  promo_code_id: string;
  workspace_id: string;
  user_id: string | null;
  subscription_id: string | null;
  created_at: string;
};

export type PromoValidationResult =
  | { valid: true; promoCode: PromoCode }
  | { valid: false; reason: string };

export type CreatePromoCodeInput = {
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  max_redemptions?: number | null;
  expires_at?: string | null;
  referral_owner_user_id?: string | null;
  referral_owner_workspace_id?: string | null;
};

export type ApplyPromoCodeInput = {
  workspaceId: string;
  userId: string;
  code: string;
  planId: string;
};
