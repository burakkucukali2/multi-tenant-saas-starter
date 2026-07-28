"use client";

import { getAdminPromoCodesAction } from "@modules/admin/admin.actions";
import type { AdminPromoCodeListResult } from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";
import { promoQueryKeys } from "../_shared/queryKeys";

export function useAdminPromoCodes({
  limit = 50,
  offset = 0,
  activeOnly,
  initialData,
}: {
  limit?: number;
  offset?: number;
  activeOnly?: boolean;
  initialData?: AdminPromoCodeListResult;
} = {}) {
  const params = { limit, offset, activeOnly };
  return useQuery<AdminPromoCodeListResult>({
    queryKey: promoQueryKeys.list(params),
    queryFn: () => getAdminPromoCodesAction(params),
    initialData,
    staleTime: 30_000,
  });
}
