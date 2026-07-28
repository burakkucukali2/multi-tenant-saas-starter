"use client";

import {
  getAdminReferralInfluencerStatsAction,
  getAdminReferralPromoStatsAction,
} from "@modules/admin/admin.actions";
import type {
  AdminReferralInfluencerStats,
  AdminReferralPromoStats,
} from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";
import { referralQueryKeys } from "../_shared/queryKeys";

export function useAdminReferralPromoStats(initialData?: AdminReferralPromoStats[]) {
  return useQuery<AdminReferralPromoStats[]>({
    queryKey: referralQueryKeys.promoStats(),
    queryFn: getAdminReferralPromoStatsAction,
    initialData,
    staleTime: 30_000,
  });
}

export function useAdminReferralInfluencerStats(initialData?: AdminReferralInfluencerStats[]) {
  return useQuery<AdminReferralInfluencerStats[]>({
    queryKey: referralQueryKeys.influencerStats(),
    queryFn: getAdminReferralInfluencerStatsAction,
    initialData,
    staleTime: 30_000,
  });
}
