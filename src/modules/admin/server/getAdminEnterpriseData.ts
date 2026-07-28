import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { adminListEnterpriseSubscriptionsService } from "@modules/enterprise/enterprise.service";
import type { AdminListEnterpriseResult } from "@modules/enterprise/types";

export async function getAdminEnterpriseData(params: {
  page?: number;
}): Promise<AdminListEnterpriseResult> {
  const { supabase } = await createAdminContextWithPermission("enterprise:read");

  const limit = 50;
  const offset = ((params.page ?? 1) - 1) * limit;

  return adminListEnterpriseSubscriptionsService(supabase, { limit, offset });
}
