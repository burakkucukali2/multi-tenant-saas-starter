import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { adminListWorkspacesService } from "@modules/admin/admin.service";

import type { AdminWorkspaceListResult } from "../types";

export async function getAdminWorkspacesData(params: {
  page?: number;
  search?: string;
}): Promise<AdminWorkspaceListResult> {
  const { supabase } = await createAdminContextWithPermission("workspace:read");

  const limit = 30;
  const offset = ((params.page ?? 1) - 1) * limit;

  return adminListWorkspacesService(supabase, {
    limit,
    offset,
    search: params.search,
  });
}
