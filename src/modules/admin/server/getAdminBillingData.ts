import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { adminListSubscriptionsService } from "@modules/admin/admin.service";

import type { AdminSubscriptionListResult } from "../types";

export async function getAdminBillingData(params: {
  page?: number;
  status?: string;
}): Promise<AdminSubscriptionListResult> {
  const { supabase } = await createAdminContextWithPermission("billing:read");

  const limit = 30;
  const offset = ((params.page ?? 1) - 1) * limit;

  return adminListSubscriptionsService(supabase, {
    limit,
    offset,
    status: params.status,
  });
}
