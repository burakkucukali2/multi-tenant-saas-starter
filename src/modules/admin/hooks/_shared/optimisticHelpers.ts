import type { QueryClient } from "@tanstack/react-query";
import type { AdminPromoCodeListResult } from "@modules/admin/types";
import { promoQueryKeys } from "./queryKeys";

export function optimisticPromoCodePatch(
  queryClient: QueryClient,
  id: string,
  patch: Partial<AdminPromoCodeListResult["promoCodes"][number]>
) {
  queryClient.cancelQueries({ queryKey: promoQueryKeys.all });
  queryClient
    .getQueriesData<AdminPromoCodeListResult>({ queryKey: promoQueryKeys.all })
    .forEach(([key, data]) => {
      if (!data) return;
      queryClient.setQueryData<AdminPromoCodeListResult>(key, {
        ...data,
        promoCodes: data.promoCodes.map(p => (p.id === id ? { ...p, ...patch } : p)),
      });
    });
}

export function syncPromoCodeFromServer(
  queryClient: QueryClient,
  id: string,
  updated: AdminPromoCodeListResult["promoCodes"][number]
) {
  queryClient
    .getQueriesData<AdminPromoCodeListResult>({ queryKey: promoQueryKeys.all })
    .forEach(([key, data]) => {
      if (!data) return;
      queryClient.setQueryData<AdminPromoCodeListResult>(key, {
        ...data,
        promoCodes: data.promoCodes.map(p => (p.id === id ? updated : p)),
      });
    });
}
