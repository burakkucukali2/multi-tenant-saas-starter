export type ReferralStatus = "pending" | "converted" | "rewarded";

export type Referral = {
  id: string;
  promo_code_id: string;
  referrer_user_id: string | null;
  referrer_workspace_id: string | null;
  referred_user_id: string | null;
  referred_workspace_id: string | null;
  subscription_id: string | null;
  status: ReferralStatus;
  reward_amount: number | null;
  reward_granted: boolean;
  created_at: string;
};

export type CreateReferralParams = {
  promoCodeId: string;
  referrerUserId: string;
  referrerWorkspaceId: string | null;
  referredUserId: string;
  referredWorkspaceId: string;
};

export type MarkReferralConvertedParams = {
  referredWorkspaceId: string;
  subscriptionId: string;
};
