import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { adminListPromoCodesService } from "@modules/admin/admin.service";

import type { AdminPromoCodeListResult } from "../types";

export async function getAdminPromoCodesData(): Promise<AdminPromoCodeListResult> {
  const { supabase } = await createAdminContextWithPermission("promo:manage");
  return adminListPromoCodesService(supabase, { limit: 50, offset: 0 });
}
