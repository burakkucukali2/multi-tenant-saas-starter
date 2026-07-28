import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { adminListUsersService } from "@modules/admin/admin.service";

import type { AdminUserListResult } from "../types";

export async function getAdminUsersData(params: {
  page?: number;
  search?: string;
  adminsOnly?: boolean;
  includeDeleted?: boolean;
}): Promise<AdminUserListResult> {
  const { supabase } = await createAdminContextWithPermission("user:read");

  const limit = 30;
  const offset = ((params.page ?? 1) - 1) * limit;

  return adminListUsersService(supabase, {
    limit,
    offset,
    search: params.search,
    adminsOnly: params.adminsOnly,
    includeDeleted: params.includeDeleted,
  });
}
