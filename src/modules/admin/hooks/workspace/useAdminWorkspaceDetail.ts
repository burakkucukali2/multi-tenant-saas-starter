"use client";

import { getAdminWorkspaceDetailAction } from "@modules/admin/admin.actions";
import type { AdminWorkspaceDetail } from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";
import { adminQueryKeys } from "../_shared/queryKeys";

export function useAdminWorkspaceDetail(workspaceId: string | null) {
  return useQuery<AdminWorkspaceDetail>({
    queryKey: adminQueryKeys.workspaceDetail(workspaceId ?? ""),
    queryFn: () => getAdminWorkspaceDetailAction(workspaceId!),
    enabled: !!workspaceId,
    staleTime: 30_000,
  });
}
