"use client";

import {
  getAdminReferralsAction,
} from "@modules/admin/admin.actions";
import type { AdminReferralListResult } from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";
import { referralQueryKeys } from "../_shared/queryKeys";

export function useAdminReferrals({
  limit = 50,
  offset = 0,
  status,
  promoCodeId,
  referrerUserId,
  initialData,
}: {
  limit?: number;
  offset?: number;
  status?: string;
  promoCodeId?: string;
  referrerUserId?: string;
  initialData?: AdminReferralListResult;
} = {}) {
  const params = { limit, offset, status, promoCodeId, referrerUserId };
  return useQuery<AdminReferralListResult>({
    queryKey: referralQueryKeys.list(params),
    queryFn: () => getAdminReferralsAction(params),
    initialData,
    staleTime: 30_000,
  });
}
