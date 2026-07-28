"use server";

import { createAdminContextWithPermission } from "@lib/server/admin-context";
import {
  adminAddWorkspaceMemberService,
  adminBanUserService,
  adminBanWorkspaceService,
  adminCancelSubscriptionService,
  adminChangeWorkspaceMemberRoleService,
  adminCreatePlanService,
  adminCreatePromoCodeService,
  adminDeactivatePromoCodeService,
  adminDeletePlanService,
  adminDeletePromoCodeService,
  adminDeleteUserService,
  adminDeleteWorkspaceService,
  adminGetBillingSettingsService,
  adminGetReferralInfluencerStatsService,
  adminGetReferralPromoStatsService,
  adminGetUserDetailService,
  adminGetWorkspaceDetailService,
  adminHardDeleteUserService,
  adminListAuditLogsService,
  adminListPlansService,
  adminListPromoCodesService,
  adminListReferralsService,
  adminListUsersService,
  adminListWorkspacesService,
  adminReactivatePromoCodeService,
  adminReactivateSubscriptionService,
  adminRemoveWorkspaceMemberService,
  adminRestoreUserService,
  adminSoftDeleteUserService,
  adminUnbanUserService,
  adminUnbanWorkspaceService,
  adminUpdateBillingSettingsService,
  adminUpdatePlanService,
  adminUpdatePromoCodeService,
  deleteProjectLocaleService,
  getProjectLocalesService,
  upsertProjectLocaleService,
} from "@modules/admin/admin.service";
import type {
  AdminAddMemberInput,
  AdminAuditLogListResult,
  AdminBillingSettings,
  AdminChangeMemberRoleInput,
  AdminPlan,
  AdminPlanInput,
  AdminPromoCode,
  AdminPromoCodeInput,
  AdminPromoCodeListResult,
  AdminPromoCodeUpdateInput,
  AdminReferralInfluencerStats,
  AdminReferralListResult,
  AdminReferralPromoStats,
  AdminRemoveMemberInput,
  AdminUserDetail,
  AdminUserListResult,
  AdminWorkspaceDetail,
  AdminWorkspaceListResult,
  AdminWorkspaceMember,
  ProjectLocale,
} from "@modules/admin/types";
import { revalidatePath } from "next/cache";

export async function getAdminUserDetailAction(userId: string): Promise<AdminUserDetail | null> {
  const { supabase } = await createAdminContextWithPermission("user:read");
  return adminGetUserDetailService(supabase, userId);
}

export async function getAdminWorkspaceDetailAction(
  workspaceId: string
): Promise<AdminWorkspaceDetail> {
  const { supabase } = await createAdminContextWithPermission("workspace:read");
  return adminGetWorkspaceDetailService(supabase, workspaceId);
}

export async function getAdminUsersAction(params: {
  limit?: number;
  offset?: number;
  search?: string;
  adminsOnly?: boolean;
  includeDeleted?: boolean;
}): Promise<AdminUserListResult> {
  const { supabase } = await createAdminContextWithPermission("user:read");
  return adminListUsersService(supabase, params);
}

export async function getAdminWorkspacesAction(params: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<AdminWorkspaceListResult> {
  const { supabase } = await createAdminContextWithPermission("workspace:read");
  return adminListWorkspacesService(supabase, params);
}

export async function getAdminAuditLogsAction(params: {
  limit?: number;
  offset?: number;
  action?: string;
  targetType?: string;
  adminId?: string;
}): Promise<AdminAuditLogListResult> {
  const { supabase } = await createAdminContextWithPermission("audit:read");
  return adminListAuditLogsService(supabase, params);
}

export async function banUserAction(userId: string, reason?: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("user:ban");
  await adminBanUserService(supabase, userId, reason);
  revalidatePath("/admin/users");
}

export async function unbanUserAction(userId: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("user:ban");
  await adminUnbanUserService(supabase, userId);
  revalidatePath("/admin/users");
}

export async function softDeleteUserAction(userId: string, reason: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("user:delete");
  await adminSoftDeleteUserService(supabase, userId, reason);
  revalidatePath("/admin/users");
}

export async function restoreUserAction(userId: string, reason?: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("user:update");
  await adminRestoreUserService(supabase, userId, reason);
  revalidatePath("/admin/users");
}

export async function hardDeleteUserAction(userId: string, reason: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("user:delete");
  await adminHardDeleteUserService(supabase, userId, reason);
  revalidatePath("/admin/users");
}

/** @deprecated Use hardDeleteUserAction for new code. */
export async function deleteUserAction(userId: string, reason: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("user:delete");
  await adminDeleteUserService(supabase, userId, reason);
  revalidatePath("/admin/users");
}

export async function getAdminPlansAction(): Promise<AdminPlan[]> {
  const { supabase } = await createAdminContextWithPermission("plan:read");
  return adminListPlansService(supabase);
}

export async function getAdminBillingSettingsAction(): Promise<AdminBillingSettings> {
  const { supabase } = await createAdminContextWithPermission("billing:read");
  return adminGetBillingSettingsService(supabase);
}

export async function updateAdminBillingSettingsAction(
  input: AdminBillingSettings
): Promise<AdminBillingSettings> {
  const { supabase } = await createAdminContextWithPermission("billing:update");
  const settings = await adminUpdateBillingSettingsService(supabase, input);
  revalidatePath("/admin/plans");
  revalidatePath("/");
  return settings;
}

export async function createPlanAction(input: AdminPlanInput): Promise<AdminPlan> {
  const { supabase } = await createAdminContextWithPermission("plan:update");
  return adminCreatePlanService(supabase, input);
}

export async function updatePlanAction(
  planId: string,
  input: Partial<AdminPlanInput>
): Promise<AdminPlan> {
  const { supabase } = await createAdminContextWithPermission("plan:update");
  return adminUpdatePlanService(supabase, planId, input);
}

export async function deletePlanAction(planId: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("plan:delete");
  return adminDeletePlanService(supabase, planId);
}

export async function getProjectLocalesAction(): Promise<ProjectLocale[]> {
  const { supabase } = await createAdminContextWithPermission("plan:read");
  return getProjectLocalesService(supabase);
}

export async function upsertProjectLocaleAction(
  locale: Omit<ProjectLocale, "created_at">
): Promise<ProjectLocale> {
  const { supabase } = await createAdminContextWithPermission("settings:manage");
  const result = await upsertProjectLocaleService(supabase, locale);
  revalidatePath("/admin/plans");
  return result;
}

export async function deleteProjectLocaleAction(code: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("settings:manage");
  await deleteProjectLocaleService(supabase, code);
  revalidatePath("/admin/plans");
}

export async function adminAddWorkspaceMemberAction(
  input: AdminAddMemberInput
): Promise<AdminWorkspaceMember> {
  const { supabase } = await createAdminContextWithPermission("workspace:manageMembers");
  return adminAddWorkspaceMemberService(supabase, input);
}

export async function adminRemoveWorkspaceMemberAction(
  input: AdminRemoveMemberInput
): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("workspace:manageMembers");
  return adminRemoveWorkspaceMemberService(supabase, input);
}

export async function adminChangeWorkspaceMemberRoleAction(
  input: AdminChangeMemberRoleInput
): Promise<void> {
  const permission =
    input.role === "owner" ? "workspace:transferOwnership" : "workspace:manageMembers";
  const { supabase } = await createAdminContextWithPermission(permission);
  return adminChangeWorkspaceMemberRoleService(supabase, input);
}

export async function banWorkspaceAction(workspaceId: string, reason?: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("workspace:ban");
  await adminBanWorkspaceService(supabase, workspaceId, reason);
  revalidatePath("/admin/workspaces");
}

export async function unbanWorkspaceAction(workspaceId: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("workspace:ban");
  await adminUnbanWorkspaceService(supabase, workspaceId);
  revalidatePath("/admin/workspaces");
}

export async function deleteWorkspaceAction(workspaceId: string, reason: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("workspace:delete");
  await adminDeleteWorkspaceService(supabase, workspaceId, reason);
  revalidatePath("/admin/workspaces");
}

export async function getAdminPromoCodesAction(params: {
  limit?: number;
  offset?: number;
  activeOnly?: boolean;
}): Promise<AdminPromoCodeListResult> {
  const { supabase } = await createAdminContextWithPermission("promo:manage");
  return adminListPromoCodesService(supabase, params);
}

export async function createPromoCodeAction(input: AdminPromoCodeInput): Promise<AdminPromoCode> {
  const { supabase, user } = await createAdminContextWithPermission("promo:manage");
  return adminCreatePromoCodeService(supabase, input, user.id);
}

export async function deactivatePromoCodeAction(id: string): Promise<AdminPromoCode> {
  const { supabase } = await createAdminContextWithPermission("promo:manage");
  return adminDeactivatePromoCodeService(supabase, id);
}

export async function reactivatePromoCodeAction(id: string): Promise<AdminPromoCode> {
  const { supabase } = await createAdminContextWithPermission("promo:manage");
  return adminReactivatePromoCodeService(supabase, id);
}

export async function deleteAdminPromoCodeAction(id: string): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("promo:manage");
  return adminDeletePromoCodeService(supabase, id);
}

export async function updatePromoCodeAction(
  id: string,
  input: AdminPromoCodeUpdateInput
): Promise<AdminPromoCode> {
  const { supabase } = await createAdminContextWithPermission("promo:manage");
  return adminUpdatePromoCodeService(supabase, id, input);
}

export async function getAdminReferralsAction(params: {
  limit?: number;
  offset?: number;
  status?: string;
  promoCodeId?: string;
  referrerUserId?: string;
}): Promise<AdminReferralListResult> {
  const { supabase } = await createAdminContextWithPermission("referral:read");
  return adminListReferralsService(supabase, params);
}

export async function getAdminReferralPromoStatsAction(): Promise<AdminReferralPromoStats[]> {
  const { supabase } = await createAdminContextWithPermission("referral:read");
  return adminGetReferralPromoStatsService(supabase);
}

export async function getAdminReferralInfluencerStatsAction(): Promise<
  AdminReferralInfluencerStats[]
> {
  const { supabase } = await createAdminContextWithPermission("referral:read");
  return adminGetReferralInfluencerStatsService(supabase);
}

export async function cancelSubscriptionAction(params: {
  subscriptionId: string;
  stripeSubscriptionId: string;
  cancelImmediately: boolean;
  reason?: string;
}): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("billing:update");
  await adminCancelSubscriptionService(supabase, params);
  revalidatePath("/admin/billing");
  revalidatePath("/admin/audit-logs");
}

export async function reactivateSubscriptionAction(params: {
  subscriptionId: string;
  stripeSubscriptionId: string;
  reason?: string;
}): Promise<void> {
  const { supabase } = await createAdminContextWithPermission("billing:update");
  await adminReactivateSubscriptionService(supabase, params);
  revalidatePath("/admin/billing");
  revalidatePath("/admin/audit-logs");
}
