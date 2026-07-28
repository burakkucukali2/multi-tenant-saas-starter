import { isSuperAdminDesignatedEmail } from "@lib/super-admin/config";
import { getPlatformAdminRole } from "@modules/admin/admin.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

export async function isSuperAdminUser(
  supabase: IDatabaseClient,
  userId: string
): Promise<boolean> {
  const role = await getPlatformAdminRole(supabase, userId);
  return role === "super_admin";
}

export async function isSuperAdminBoundUser(
  supabase: IDatabaseClient,
  userId: string,
  email: string | undefined
): Promise<boolean> {
  if (await isSuperAdminUser(supabase, userId)) return true;
  return isSuperAdminDesignatedEmail(email);
}
