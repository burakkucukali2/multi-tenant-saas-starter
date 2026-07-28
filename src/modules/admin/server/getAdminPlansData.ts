import { createAdminContextWithPermission } from "@lib/server/admin-context";
import {
  adminGetBillingSettingsService,
  adminListPlansService,
  getProjectLocalesService,
} from "@modules/admin/admin.service";

import type { AdminPlansPageData } from "../types";

export async function getAdminPlansData(): Promise<AdminPlansPageData> {
  const { supabase } = await createAdminContextWithPermission("plan:read");
  const [plans, billingSettings, locales] = await Promise.all([
    adminListPlansService(supabase),
    adminGetBillingSettingsService(supabase),
    getProjectLocalesService(supabase),
  ]);

  return { plans, billingSettings, locales };
}
