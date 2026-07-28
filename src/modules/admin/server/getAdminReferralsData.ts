import { createAdminContextWithPermission } from "@lib/server/admin-context";
import {
  adminGetReferralInfluencerStatsService,
  adminGetReferralPromoStatsService,
  adminListReferralsService,
} from "@modules/admin/admin.service";
import type {
  AdminReferralInfluencerStats,
  AdminReferralListResult,
  AdminReferralPromoStats,
} from "@modules/admin/types";

export type AdminReferralsData = {
  referrals: AdminReferralListResult;
  promoStats: AdminReferralPromoStats[];
  influencerStats: AdminReferralInfluencerStats[];
};

export async function getAdminReferralsData(): Promise<AdminReferralsData> {
  const { supabase } = await createAdminContextWithPermission("referral:read");
  const [referrals, promoStats, influencerStats] = await Promise.all([
    adminListReferralsService(supabase, { limit: 50, offset: 0 }),
    adminGetReferralPromoStatsService(supabase),
    adminGetReferralInfluencerStatsService(supabase),
  ]);
  return { referrals, promoStats, influencerStats };
}
