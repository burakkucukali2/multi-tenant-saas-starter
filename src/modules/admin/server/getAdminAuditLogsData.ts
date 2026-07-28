import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { adminListAuditLogsService } from "@modules/admin/admin.service";

import type { AdminAuditLogListResult } from "../types";

export async function getAdminAuditLogsData(params: {
  page?: number;
  action?: string;
  targetType?: string;
}): Promise<AdminAuditLogListResult> {
  const { supabase } = await createAdminContextWithPermission("audit:read");

  const limit = 30;
  const offset = ((params.page ?? 1) - 1) * limit;

  return adminListAuditLogsService(supabase, {
    limit,
    offset,
    action: params.action,
    targetType: params.targetType,
  });
}
