"use server";

import { sendPlatformAdminInviteEmail } from "@lib/email/resend";
import { getActiveLocale } from "@lib/i18n/locale";
import { createAdminContextWithPermission } from "@lib/server/admin-context";
import type { PlatformRole } from "@lib/rbac/platform";
import { createRequestContext } from "@lib/server/context";
import {
  acceptPlatformAdminInviteService,
  deletePlatformAdminInviteService,
  deleteExpiredPlatformAdminInvitesService,
  disablePlatformAdminService,
  enablePlatformAdminService,
  invitePlatformAdminService,
  listPlatformAdminInvitesService,
  listPlatformAdminsService,
  removePlatformAdminService,
  resendPlatformAdminInviteService,
  revokePlatformAdminInviteService,
  updatePlatformAdminRoleService,
  validatePlatformAdminInviteTokenService,
} from "@modules/platform-admins/platform-admins.service";
import type {
  PlatformAdminInviteWithComputed,
  PlatformAdminListResult,
} from "@modules/platform-admins/types";
import { revalidatePath } from "next/cache";

export async function listPlatformAdminsReadAction(params: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<PlatformAdminListResult> {
  const { supabase } = await createAdminContextWithPermission("platformAdmin:invite");
  return listPlatformAdminsService(supabase, params);
}

export async function listPlatformAdminInvitesReadAction(): Promise<
  PlatformAdminInviteWithComputed[]
> {
  const { supabase } = await createAdminContextWithPermission("platformAdmin:invite");
  return listPlatformAdminInvitesService(supabase);
}

export async function invitePlatformAdminAction(
  email: string,
  role: PlatformRole
): Promise<string> {
  const { supabase, user } = await createAdminContextWithPermission("platformAdmin:invite");
  const locale = await getActiveLocale();
  const metaName = user.user_metadata?.full_name;
  const inviterName =
    typeof metaName === "string" && metaName.trim() ? metaName : (user.email ?? "Admin");
  const { inviteId, token } = await invitePlatformAdminService(supabase, { email, role });
  await sendPlatformAdminInviteEmail({
    to: email.trim().toLowerCase(),
    token,
    inviterName,
    locale,
  });
  revalidatePath("/admin/platform-admins");
  return inviteId;
}

export async function resendPlatformAdminInviteAction(
  inviteId: string,
  email: string
): Promise<void> {
  const { supabase, user } = await createAdminContextWithPermission("platformAdmin:invite");
  const locale = await getActiveLocale();
  const metaName = user.user_metadata?.full_name;
  const inviterName =
    typeof metaName === "string" && metaName.trim() ? metaName : (user.email ?? "Admin");
  const token = await resendPlatformAdminInviteService(supabase, inviteId);
  await sendPlatformAdminInviteEmail({
    to: email.trim().toLowerCase(),
    token,
    inviterName,
    locale,
  });
  revalidatePath("/admin/platform-admins");
}

export async function revokePlatformAdminInviteAction(inviteId: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("platformAdmin:invite");
  await revokePlatformAdminInviteService(supabase, inviteId);
  revalidatePath("/admin/platform-admins");
}

export async function deletePlatformAdminInviteAction(inviteId: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("archived:delete");
  await deletePlatformAdminInviteService(supabase, inviteId);
  revalidatePath("/admin/platform-admins");
}

export async function deleteExpiredPlatformAdminInvitesAction(): Promise<number> {
  const { supabase } = await createAdminContextWithPermission("platformAdmin:invite");
  const count = await deleteExpiredPlatformAdminInvitesService(supabase);
  revalidatePath("/admin/platform-admins");
  return count;
}

export async function updatePlatformAdminRoleAction(
  adminId: string,
  role: PlatformRole
): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("platformAdmin:updateRole");
  await updatePlatformAdminRoleService(supabase, adminId, role);
  revalidatePath("/admin/platform-admins");
}

export async function disablePlatformAdminAction(adminId: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("platformAdmin:disable");
  await disablePlatformAdminService(supabase, adminId);
  revalidatePath("/admin/platform-admins");
}

export async function enablePlatformAdminAction(adminId: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("platformAdmin:enable");
  await enablePlatformAdminService(supabase, adminId);
  revalidatePath("/admin/platform-admins");
}

export async function removePlatformAdminAction(adminId: string): Promise<void> {
  const { supabase, user } = await createAdminContextWithPermission("platformAdmin:remove");
  await removePlatformAdminService(supabase, adminId, user.id);
  revalidatePath("/admin/platform-admins");
}

export async function validatePlatformAdminInviteAction(
  token: string
): Promise<PlatformAdminInviteWithComputed> {
  const { supabase } = await createRequestContext();
  return validatePlatformAdminInviteTokenService(supabase, token);
}

export async function acceptPlatformAdminInviteAction(token: string): Promise<void> {
  const { supabase } = await createRequestContext();
  await acceptPlatformAdminInviteService(supabase, token);
}

