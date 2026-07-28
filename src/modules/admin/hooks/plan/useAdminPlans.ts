"use client";

import { getAdminPlansAction } from "@modules/admin/admin.actions";
import type { AdminPlan } from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";
import { adminQueryKeys } from "../_shared/queryKeys";

export function useAdminPlans(initialData?: AdminPlan[]) {
  return useQuery<AdminPlan[]>({
    queryKey: adminQueryKeys.plans(),
    queryFn: getAdminPlansAction,
    initialData,
    staleTime: 30_000,
  });
}
