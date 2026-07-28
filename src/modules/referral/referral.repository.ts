import type { IDatabaseClient } from "@services/interfaces/database";

import type { CreateReferralParams, Referral } from "./types";

export async function insertReferral(
  supabase: IDatabaseClient,
  params: CreateReferralParams
): Promise<Referral> {
  const { data, error } = await supabase
    .from("referrals")
    .insert({
      promo_code_id: params.promoCodeId,
      referrer_user_id: params.referrerUserId,
      referrer_workspace_id: params.referrerWorkspaceId,
      referred_user_id: params.referredUserId,
      referred_workspace_id: params.referredWorkspaceId,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data as Referral;
}

export async function getReferralByReferredWorkspace(
  supabase: IDatabaseClient,
  referredWorkspaceId: string
): Promise<Referral | null> {
  const { data, error } = await supabase
    .from("referrals")
    .select("*")
    .eq("referred_workspace_id", referredWorkspaceId)
    .maybeSingle();

  if (error) throw error;
  return data as Referral | null;
}

export async function updateReferralConverted(
  supabase: IDatabaseClient,
  referredWorkspaceId: string,
  subscriptionId: string
): Promise<void> {
  const { error } = await supabase
    .from("referrals")
    .update({ status: "converted", subscription_id: subscriptionId })
    .eq("referred_workspace_id", referredWorkspaceId)
    .eq("status", "pending");

  if (error) throw error;
}
