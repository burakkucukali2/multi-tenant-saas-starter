"use client";

import { getAdminBillingSettingsAction } from "@modules/admin/admin.actions";
import type { AdminBillingSettings } from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";
import { adminQueryKeys } from "../_shared/queryKeys";

export function useAdminBillingSettings(initialData?: AdminBillingSettings) {
  return useQuery<AdminBillingSettings>({
    queryKey: adminQueryKeys.billingSettings(),
    queryFn: getAdminBillingSettingsAction,
    initialData,
    staleTime: 30_000,
  });
}
