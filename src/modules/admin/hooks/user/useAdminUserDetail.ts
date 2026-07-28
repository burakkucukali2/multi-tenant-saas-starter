"use client";

import { getAdminUserDetailAction, getAdminAuditLogsAction } from "@modules/admin/admin.actions";
import type { AdminUserDetail, AdminAuditLogListResult } from "@modules/admin/types";
import { useQuery } from "@tanstack/react-query";
import { adminQueryKeys } from "../_shared/queryKeys";

export function useAdminUserDetail(userId: string | null) {
  return useQuery<AdminUserDetail | null>({
    queryKey: adminQueryKeys.userDetail(userId ?? ""),
    queryFn: () => getAdminUserDetailAction(userId!),
    enabled: !!userId,
    staleTime: 30_000,
    retry: false,
  });
}

interface UseAdminAuditLogsOptions {
  limit?: number;
  offset?: number;
  action?: string;
  targetType?: string;
  adminId?: string;
  initialData?: AdminAuditLogListResult;
}

export function useAdminAuditLogs({
  limit = 30,
  offset = 0,
  action,
  targetType,
  adminId,
  initialData,
}: UseAdminAuditLogsOptions = {}) {
  const params = { limit, offset, action, targetType, adminId };
  return useQuery<AdminAuditLogListResult>({
    queryKey: adminQueryKeys.auditLogs(params),
    queryFn: () => getAdminAuditLogsAction(params),
    initialData,
    staleTime: 15_000,
  });
}
