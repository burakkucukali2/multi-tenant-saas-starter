import { stripe } from "@lib/stripe/client";
import {
  resolvePlanStripeCredentials,
  syncStripeProductAndPriceMetadata,
} from "@lib/stripe/sync";
import {
  adminAddWorkspaceMember,
  adminBanUser,
  adminBanWorkspace,
  adminCancelSubscriptionInDB,
  adminChangeWorkspaceMemberRole,
  adminCreatePlan,
  adminDeletePlan,
  adminDeletePromoCode,
  adminDeleteUser,
  adminDeleteWorkspace,
  adminGetBillingSettings,
  adminGetPlanById,
  adminGetPromoCodeById,
  adminGetReferralInfluencerStats,
  adminGetReferralPromoStats,
  adminGetUsageSummary,
  adminGetUserDetail,
  adminGetWorkspaceDetail,
  adminHardDeleteUser,
  adminListAuditLogs,
  adminListPlans,
  adminListPromoCodes,
  adminListReferrals,
  adminListSubscriptions,
  adminListUsageEvents,
  adminListUsers,
  adminListWorkspaces,
  adminReactivateSubscriptionInDB,
  adminRemoveWorkspaceMember,
  adminRestoreUser,
  adminSetPromoCodeActive,
  adminSoftDeleteUser,
  adminUnbanUser,
  adminUnbanWorkspace,
  adminUpdateBillingSettings,
  adminUpdatePlan,
  adminUpdatePromoCode,
  deleteProjectLocale,
  getAdminStats,
  getProjectLocales,
  upsertProjectLocale,
} from "@modules/admin/admin.repository";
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
  AdminStats,
  AdminSubscriptionListResult,
  AdminUsageEventListResult,
  AdminUsageSummary,
  AdminUserDetail,
  AdminUserListResult,
  AdminWorkspaceDetail,
  AdminWorkspaceListResult,
  AdminWorkspaceMember,
  ProjectLocale,
} from "@modules/admin/types";
import { createPromoCodeService } from "@modules/promo/promo.service";
import { hardDeleteUserWithAuth } from "@lib/server/hard-delete-user-with-auth";
import type { IDatabaseClient } from "@services/interfaces/database";

export async function getAdminStatsService(
  supabase: IDatabaseClient
): Promise<AdminStats> {
  return getAdminStats(supabase);
}

export async function adminListUsersService(
  supabase: IDatabaseClient,
  params: {
    limit?: number;
    offset?: number;
    search?: string;
    includeDeleted?: boolean;
    adminsOnly?: boolean;
  }
): Promise<AdminUserListResult> {
  return adminListUsers(supabase, params);
}

export async function adminListWorkspacesService(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; search?: string }
): Promise<AdminWorkspaceListResult> {
  return adminListWorkspaces(supabase, params);
}

export async function adminListSubscriptionsService(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; status?: string }
): Promise<AdminSubscriptionListResult> {
  return adminListSubscriptions(supabase, params);
}

export async function adminGetWorkspaceDetailService(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<AdminWorkspaceDetail> {
  return adminGetWorkspaceDetail(supabase, workspaceId);
}

export async function adminGetUserDetailService(
  supabase: IDatabaseClient,
  userId: string
): Promise<AdminUserDetail | null> {
  return adminGetUserDetail(supabase, userId);
}

export async function adminBanUserService(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  return adminBanUser(supabase, userId, reason);
}

export async function adminUnbanUserService(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  return adminUnbanUser(supabase, userId);
}

export async function adminSoftDeleteUserService(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  return adminSoftDeleteUser(supabase, userId, reason);
}

export async function adminRestoreUserService(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  return adminRestoreUser(supabase, userId, reason);
}

export async function adminHardDeleteUserService(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  await hardDeleteUserWithAuth(async () => {
    await adminHardDeleteUser(supabase, userId, reason);
    return userId;
  });
}

/** @deprecated Use adminHardDeleteUserService for new code. */
export async function adminDeleteUserService(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  return adminDeleteUser(supabase, userId, reason);
}

export async function adminBanWorkspaceService(
  supabase: IDatabaseClient,
  workspaceId: string,
  reason?: string
): Promise<void> {
  return adminBanWorkspace(supabase, workspaceId, reason);
}

export async function adminUnbanWorkspaceService(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<void> {
  return adminUnbanWorkspace(supabase, workspaceId);
}

export async function adminDeleteWorkspaceService(
  supabase: IDatabaseClient,
  workspaceId: string,
  reason?: string
): Promise<void> {
  return adminDeleteWorkspace(supabase, workspaceId, reason);
}

export async function adminListPlansService(
  supabase: IDatabaseClient
): Promise<AdminPlan[]> {
  return adminListPlans(supabase);
}

export async function adminGetBillingSettingsService(
  supabase: IDatabaseClient
): Promise<AdminBillingSettings> {
  return adminGetBillingSettings(supabase);
}

export async function adminUpdateBillingSettingsService(
  supabase: IDatabaseClient,
  input: AdminBillingSettings
): Promise<AdminBillingSettings> {
  return adminUpdateBillingSettings(supabase, input);
}

function adminPlanToInput(plan: AdminPlan): AdminPlanInput {
  return {
    name: plan.name,
    slug: plan.slug,
    description: plan.description,
    name_i18n: plan.name_i18n,
    description_i18n: plan.description_i18n,
    billing_model: plan.billing_model,
    stripe_product_id: plan.stripe_product_id,
    stripe_price_id: plan.stripe_price_id,
    price_amount: plan.price_amount,
    currency: plan.currency,
    interval: plan.interval,
    features: plan.features,
    limits: plan.limits,
    features_i18n: plan.features_i18n,
    limits_i18n: plan.limits_i18n,
    is_active: plan.is_active,
    yearly_discount_percentage: plan.yearly_discount_percentage,
  };
}

function mergeAdminPlanInput(existing: AdminPlan, patch: Partial<AdminPlanInput>): AdminPlanInput {
  return { ...adminPlanToInput(existing), ...patch };
}

async function resolveAdminPlanStripeCredentials(input: AdminPlanInput): Promise<AdminPlanInput> {
  const credentials = await resolvePlanStripeCredentials(input);
  return { ...input, ...credentials };
}

async function syncStripeProductAndPriceFromPlan(plan: AdminPlan): Promise<void> {
  await syncStripeProductAndPriceMetadata(plan);
}

export async function adminCreatePlanService(
  supabase: IDatabaseClient,
  input: AdminPlanInput
): Promise<AdminPlan> {
  const withStripe = await resolveAdminPlanStripeCredentials(input);
  const plan = await adminCreatePlan(supabase, withStripe);
  await syncStripeProductAndPriceFromPlan(plan);
  return plan;
}

export async function adminUpdatePlanService(
  supabase: IDatabaseClient,
  planId: string,
  input: Partial<AdminPlanInput>
): Promise<AdminPlan> {
  const existing = await adminGetPlanById(supabase, planId);
  if (!existing) {
    throw new Error("Plan not found");
  }
  const merged = mergeAdminPlanInput(existing, input);
  const withStripe = await resolveAdminPlanStripeCredentials(merged);
  const plan = await adminUpdatePlan(supabase, planId, withStripe);
  await syncStripeProductAndPriceFromPlan(plan);
  return plan;
}

export async function adminDeletePlanService(
  supabase: IDatabaseClient,
  planId: string
): Promise<void> {
  return adminDeletePlan(supabase, planId);
}

export async function getProjectLocalesService(
  supabase: IDatabaseClient
): Promise<ProjectLocale[]> {
  return getProjectLocales(supabase);
}

export async function upsertProjectLocaleService(
  supabase: IDatabaseClient,
  locale: Omit<ProjectLocale, "created_at">
): Promise<ProjectLocale> {
  return upsertProjectLocale(supabase, locale);
}

export async function deleteProjectLocaleService(
  supabase: IDatabaseClient,
  code: string
): Promise<void> {
  return deleteProjectLocale(supabase, code);
}

export async function adminAddWorkspaceMemberService(
  supabase: IDatabaseClient,
  input: AdminAddMemberInput
): Promise<AdminWorkspaceMember> {
  return adminAddWorkspaceMember(
    supabase,
    input.workspaceId,
    input.userId,
    input.role,
    input.reason
  );
}

export async function adminRemoveWorkspaceMemberService(
  supabase: IDatabaseClient,
  input: AdminRemoveMemberInput
): Promise<void> {
  return adminRemoveWorkspaceMember(supabase, input.workspaceId, input.membershipId, input.reason);
}

export async function adminChangeWorkspaceMemberRoleService(
  supabase: IDatabaseClient,
  input: AdminChangeMemberRoleInput
): Promise<void> {
  return adminChangeWorkspaceMemberRole(
    supabase,
    input.workspaceId,
    input.membershipId,
    input.role,
    input.reason
  );
}

export async function adminListAuditLogsService(
  supabase: IDatabaseClient,
  params: {
    limit?: number;
    offset?: number;
    action?: string;
    targetType?: string;
    adminId?: string;
  }
): Promise<AdminAuditLogListResult> {
  return adminListAuditLogs(supabase, params);
}

export async function adminListUsageEventsService(
  supabase: IDatabaseClient,
  params: {
    limit?: number;
    offset?: number;
    workspaceId?: string;
    userId?: string;
    metric?: string;
    eventType?: string;
    since?: string;
    until?: string;
  }
): Promise<AdminUsageEventListResult> {
  return adminListUsageEvents(supabase, params);
}

export async function adminGetUsageSummaryService(
  supabase: IDatabaseClient,
  params: { since?: string | null; limit?: number }
): Promise<AdminUsageSummary> {
  return adminGetUsageSummary(supabase, params);
}

// ==========================================
// ADMIN PROMO CODE SERVICES
// ==========================================

export async function adminListPromoCodesService(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; activeOnly?: boolean }
): Promise<AdminPromoCodeListResult> {
  return adminListPromoCodes(supabase, params);
}

export async function adminCreatePromoCodeService(
  supabase: IDatabaseClient,
  input: AdminPromoCodeInput,
  createdBy: string
): Promise<AdminPromoCode> {
  const promo = await createPromoCodeService(supabase, input, createdBy);
  return promo as AdminPromoCode;
}

export async function adminDeactivatePromoCodeService(
  supabase: IDatabaseClient,
  id: string
): Promise<AdminPromoCode> {
  return adminSetPromoCodeActive(supabase, id, false);
}

export async function adminReactivatePromoCodeService(
  supabase: IDatabaseClient,
  id: string
): Promise<AdminPromoCode> {
  return adminSetPromoCodeActive(supabase, id, true);
}

export async function adminDeletePromoCodeService(
  supabase: IDatabaseClient,
  id: string
): Promise<void> {
  const promoCode = await adminGetPromoCodeById(supabase, id);

  if (promoCode) {
    if (promoCode.stripe_promotion_code_id) {
      try {
        await stripe.promotionCodes.update(promoCode.stripe_promotion_code_id, { active: false });
      } catch (err) {
        console.error(
          `[promo] Failed to deactivate Stripe promotion code ${promoCode.stripe_promotion_code_id}:`,
          err
        );
      }
    }
    if (promoCode.stripe_coupon_id) {
      try {
        await stripe.coupons.del(promoCode.stripe_coupon_id);
      } catch (err) {
        console.error(`[promo] Failed to delete Stripe coupon ${promoCode.stripe_coupon_id}:`, err);
      }
    }
  }

  return adminDeletePromoCode(supabase, id);
}

export async function adminUpdatePromoCodeService(
  supabase: IDatabaseClient,
  id: string,
  input: AdminPromoCodeUpdateInput
): Promise<AdminPromoCode> {
  return adminUpdatePromoCode(supabase, id, input);
}

// ==========================================
// ADMIN REFERRAL SERVICES
// ==========================================

export async function adminListReferralsService(
  supabase: IDatabaseClient,
  params: {
    limit?: number;
    offset?: number;
    status?: string;
    promoCodeId?: string;
    referrerUserId?: string;
  }
): Promise<AdminReferralListResult> {
  return adminListReferrals(supabase, params);
}

export async function adminGetReferralPromoStatsService(
  supabase: IDatabaseClient
): Promise<AdminReferralPromoStats[]> {
  return adminGetReferralPromoStats(supabase);
}

export async function adminGetReferralInfluencerStatsService(
  supabase: IDatabaseClient
): Promise<AdminReferralInfluencerStats[]> {
  return adminGetReferralInfluencerStats(supabase);
}

// ==========================================
// ADMIN SUBSCRIPTION CANCELLATION SERVICE
// ==========================================

export async function adminCancelSubscriptionService(
  supabase: IDatabaseClient,
  params: {
    subscriptionId: string;
    stripeSubscriptionId: string;
    cancelImmediately: boolean;
    reason?: string;
  }
): Promise<void> {
  const { subscriptionId, stripeSubscriptionId, cancelImmediately, reason } = params;

  // 1. Stripe is the source of truth — update it first.
  if (cancelImmediately) {
    await stripe.subscriptions.cancel(stripeSubscriptionId);
  } else {
    await stripe.subscriptions.update(stripeSubscriptionId, {
      cancel_at_period_end: true,
    });
  }

  // 2. Mirror the Stripe state into our DB via the audited RPC.
  //    The webhook (customer.subscription.updated / deleted) will also fire
  //    and is idempotent, so double-writes are safe.
  await adminCancelSubscriptionInDB(supabase, subscriptionId, cancelImmediately, reason);
}

// ==========================================
// ADMIN SUBSCRIPTION REACTIVATION SERVICE
// ==========================================

export async function adminReactivateSubscriptionService(
  supabase: IDatabaseClient,
  params: {
    subscriptionId: string;
    stripeSubscriptionId: string;
    reason?: string;
  }
): Promise<void> {
  const { subscriptionId, stripeSubscriptionId, reason } = params;

  // 1. Remove the scheduled cancellation in Stripe first.
  await stripe.subscriptions.update(stripeSubscriptionId, {
    cancel_at_period_end: false,
  });

  // 2. Mirror into DB via audited RPC.
  await adminReactivateSubscriptionInDB(supabase, subscriptionId, reason);
}
