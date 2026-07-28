import type { IDatabaseClient } from "@services/interfaces/database";

import type { PromoCode, PromoCodeRedemption } from "./types";

export async function getPromoCodeByCode(
  supabase: IDatabaseClient,
  code: string
): Promise<PromoCode | null> {
  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .eq("code", code.trim().toUpperCase())
    .maybeSingle();

  if (error) throw error;
  return data as PromoCode | null;
}

export async function getPromoCodeById(
  supabase: IDatabaseClient,
  id: string
): Promise<PromoCode | null> {
  const { data, error } = await supabase
    .from("promo_codes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data as PromoCode | null;
}

export async function insertPromoCode(
  supabase: IDatabaseClient,
  input: {
    code: string;
    discount_type: string;
    discount_value: number;
    stripe_coupon_id: string | null;
    stripe_promotion_code_id: string | null;
    max_redemptions: number | null;
    expires_at: string | null;
    referral_owner_user_id: string | null;
    referral_owner_workspace_id: string | null;
    created_by: string | null;
  }
): Promise<PromoCode> {
  const { data, error } = await supabase
    .from("promo_codes")
    .insert(input)
    .select("*")
    .single();

  if (error) throw error;
  return data as PromoCode;
}

export async function updatePromoCodeActive(
  supabase: IDatabaseClient,
  id: string,
  isActive: boolean
): Promise<void> {
  const { error } = await supabase
    .from("promo_codes")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) throw error;
}

export async function incrementPromoCodeRedemptions(
  supabase: IDatabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase.rpc("increment_promo_redemptions", { promo_id: id });
  if (error) throw error;
}

export async function insertPromoCodeRedemption(
  supabase: IDatabaseClient,
  input: {
    promo_code_id: string;
    workspace_id: string;
    user_id: string | null;
    subscription_id: string | null;
  }
): Promise<PromoCodeRedemption> {
  const { data, error } = await supabase
    .from("promo_code_redemptions")
    .insert(input)
    .select("*")
    .single();

  if (error) throw error;
  return data as PromoCodeRedemption;
}

export async function updatePromoCodeReferralOwner(
  supabase: IDatabaseClient,
  id: string,
  referralOwnerUserId: string | null,
  referralOwnerWorkspaceId: string | null
): Promise<PromoCode> {
  const { data, error } = await supabase
    .from("promo_codes")
    .update({
      referral_owner_user_id: referralOwnerUserId,
      referral_owner_workspace_id: referralOwnerWorkspaceId,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data as PromoCode;
}

export async function getRedemptionByWorkspace(
  supabase: IDatabaseClient,
  promoCodeId: string,
  workspaceId: string
): Promise<PromoCodeRedemption | null> {
  const { data, error } = await supabase
    .from("promo_code_redemptions")
    .select("*")
    .eq("promo_code_id", promoCodeId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (error) throw error;
  return data as PromoCodeRedemption | null;
}
