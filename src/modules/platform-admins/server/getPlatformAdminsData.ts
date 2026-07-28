import { createAdminContextWithPermission } from "@lib/server/admin-context";
import {
  listPlatformAdminInvitesService,
  listPlatformAdminsService,
} from "@modules/platform-admins/platform-admins.service";

const PAGE_SIZE = 30;

export async function getPlatformAdminsData(params: {
  page: number;
  search?: string;
  role?: string;
}) {
  const { supabase, role, capabilities } = await createAdminContextWithPermission(
    "platformAdmin:invite"
  );
  const offset = (params.page - 1) * PAGE_SIZE;
  const [result, invites] = await Promise.all([
    listPlatformAdminsService(supabase, {
      limit: PAGE_SIZE,
      offset,
      search: params.search,
      role: params.role,
    }),
    listPlatformAdminInvitesService(supabase, { limit: 100, offset: 0 }),
  ]);
  return {
    admins: result.admins,
    total: result.total,
    invites,
    role,
    capabilities,
  };
}
