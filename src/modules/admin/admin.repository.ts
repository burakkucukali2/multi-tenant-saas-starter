import type { PlatformRole } from "@lib/rbac/platform";
import { NonOwnerRole, Role } from "@lib/rbac/types";
import type {
  AdminAuditLogListResult,
  AdminBillingSettings,
  AdminPlan,
  AdminPlanInput,
  AdminPromoCode,
  AdminPromoCodeListResult,
  AdminReferral,
  AdminReferralInfluencerStats,
  AdminReferralListResult,
  AdminReferralPromoStats,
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
import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";

export async function isPlatformAdmin(
  supabase: IDatabaseClient,
  userId: string
): Promise<boolean> {
  const role = await getPlatformAdminRole(supabase, userId);
  return role !== null;
}

export async function getPlatformAdminRole(
  supabase: IDatabaseClient,
  userId: string
): Promise<PlatformRole | null> {
  const { data, error } = await supabase
    .from("platform_admins")
    .select("role")
    .eq("user_id", userId)
    .is("disabled_at", null)
    .maybeSingle();

  if (error) throw error;
  if (!data?.role) return null;
  return data.role as PlatformRole;
}

export async function getAdminStats(supabase: IDatabaseClient): Promise<AdminStats> {
  const { data, error } = await supabase.rpc("admin_get_stats");
  if (error) throw error;
  return data as AdminStats;
}

export async function adminListUsers(
  supabase: IDatabaseClient,
  params: {
    limit?: number;
    offset?: number;
    search?: string;
    includeDeleted?: boolean;
    adminsOnly?: boolean;
  }
): Promise<AdminUserListResult> {
  const { data, error } = await supabase.rpc("admin_list_users", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
    p_search: params.search ?? null,
    p_include_deleted: params.includeDeleted ?? false,
    p_admins_only: params.adminsOnly ?? false,
  });
  if (error) throw error;
  const result = data as AdminUserListResult;
  const users = (result.users ?? []).map((u) => ({
    ...u,
    auth_providers: u.auth_providers ?? ["email"],
    has_profile: u.has_profile ?? false,
  }));
  return { total: result.total, users };
}

export async function adminListWorkspaces(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; search?: string }
): Promise<AdminWorkspaceListResult> {
  const { data, error } = await supabase.rpc("admin_list_workspaces", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
    p_search: params.search ?? null,
  });
  if (error) throw error;
  const result = data as AdminWorkspaceListResult;
  return { total: result.total, workspaces: result.workspaces ?? [] };
}

export async function adminListSubscriptions(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; status?: string }
): Promise<AdminSubscriptionListResult> {
  const { data, error } = await supabase.rpc("admin_list_subscriptions", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
    p_status: params.status ?? null,
  });
  if (error) throw error;
  const result = data as AdminSubscriptionListResult;
  return { total: result.total, subscriptions: result.subscriptions ?? [] };
}

export async function adminGetWorkspaceDetail(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<AdminWorkspaceDetail> {
  const { data, error } = await supabase.rpc("admin_get_workspace_detail", {
    p_workspace_id: workspaceId,
  });
  if (error) throw error;
  const detail = data as AdminWorkspaceDetail;
  return {
    ...detail,
    members: detail.members ?? [],
    invites: detail.invites ?? [],
  };
}

export async function adminGetUserDetail(
  supabase: IDatabaseClient,
  userId: string
): Promise<AdminUserDetail | null> {
  const { data, error } = await supabase.rpc("admin_get_user_detail", {
    p_user_id: userId,
  });
  if (error) throw error;
  const detail = data as AdminUserDetail;
  if (!detail?.profile) return null;
  return {
    ...detail,
    workspaces: detail.workspaces ?? [],
  };
}

export async function adminBanUser(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_ban_user", {
    p_user_id: userId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminUnbanUser(
  supabase: IDatabaseClient,
  userId: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_unban_user", {
    p_user_id: userId,
    p_reason: null,
  });
  if (error) throw error;
}

export async function adminSoftDeleteUser(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_soft_delete_user", {
    p_user_id: userId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminRestoreUser(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_restore_user", {
    p_user_id: userId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminHardDeleteUser(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_hard_delete_user", {
    p_user_id: userId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

/** @deprecated Use adminHardDeleteUser + auth cleanup. Kept for compatibility. */
export async function adminDeleteUser(
  supabase: IDatabaseClient,
  userId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_delete_user", {
    p_user_id: userId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminBanWorkspace(
  supabase: IDatabaseClient,
  workspaceId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_ban_workspace", {
    p_workspace_id: workspaceId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminUnbanWorkspace(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_unban_workspace", {
    p_workspace_id: workspaceId,
    p_reason: null,
  });
  if (error) throw error;
}

export async function adminDeleteWorkspace(
  supabase: IDatabaseClient,
  workspaceId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_delete_workspace", {
    p_workspace_id: workspaceId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminGetPlanById(
  supabase: IDatabaseClient,
  planId: string
): Promise<AdminPlan | null> {
  const { data, error } = await supabase
    .from("plans")
    .select(
      "id, name, slug, description, name_i18n, description_i18n, billing_model, stripe_product_id, stripe_price_id, price_amount, currency, interval, features, limits, features_i18n, limits_i18n, is_active, yearly_discount_percentage, created_at, updated_at"
    )
    .eq("id", planId)
    .maybeSingle();

  if (error) throw error;
  return (data ?? null) as AdminPlan | null;
}

export async function adminListPlans(supabase: IDatabaseClient): Promise<AdminPlan[]> {
  const { data, error } = await supabase
    .from("plans")
    .select(
      "id, name, slug, description, name_i18n, description_i18n, billing_model, stripe_product_id, stripe_price_id, price_amount, currency, interval, features, limits, features_i18n, limits_i18n, is_active, yearly_discount_percentage, created_at, updated_at"
    )
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as AdminPlan[];
}

export async function adminGetBillingSettings(
  supabase: IDatabaseClient
): Promise<AdminBillingSettings> {
  const { data, error } = await supabase
    .from("billing_settings")
    .select("yearly_discount_percentage")
    .eq("id", "platform")
    .maybeSingle();

  if (error) throw error;

  return {
    yearly_discount_percentage:
      (data?.yearly_discount_percentage as number | null | undefined) ?? null,
  };
}

export async function adminUpdateBillingSettings(
  supabase: IDatabaseClient,
  input: AdminBillingSettings
): Promise<AdminBillingSettings> {
  const { data, error } = await supabase
    .from("billing_settings")
    .upsert(
      {
        id: "platform",
        yearly_discount_percentage: input.yearly_discount_percentage,
      },
      { onConflict: "id" }
    )
    .select("yearly_discount_percentage")
    .single();

  if (error) throw error;
  return data as AdminBillingSettings;
}

export async function adminCreatePlan(
  supabase: IDatabaseClient,
  input: AdminPlanInput
): Promise<AdminPlan> {
  const { data, error } = await supabase
    .from("plans")
    .insert(input)
    .select(
      "id, name, slug, description, name_i18n, description_i18n, billing_model, stripe_product_id, stripe_price_id, price_amount, currency, interval, features, limits, features_i18n, limits_i18n, is_active, yearly_discount_percentage, created_at, updated_at"
    )
    .single();

  if (error) throw error;
  return data as AdminPlan;
}

export async function adminUpdatePlan(
  supabase: IDatabaseClient,
  planId: string,
  input: Partial<AdminPlanInput>
): Promise<AdminPlan> {
  const { data, error } = await supabase
    .from("plans")
    .update(input)
    .eq("id", planId)
    .select(
      "id, name, slug, description, name_i18n, description_i18n, billing_model, stripe_product_id, stripe_price_id, price_amount, currency, interval, features, limits, features_i18n, limits_i18n, is_active, yearly_discount_percentage, created_at, updated_at"
    )
    .single();

  if (error) throw error;
  return data as AdminPlan;
}

export async function adminDeletePlan(
  supabase: IDatabaseClient,
  planId: string
): Promise<void> {
  const { error } = await supabase.from("plans").delete().eq("id", planId);
  if (error) throw error;
}

export async function getProjectLocales(
  supabase: IDatabaseClient
): Promise<ProjectLocale[]> {
  const { data, error } = await supabase
    .from("project_locales")
    .select("code, label, is_default, sort_order")
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ProjectLocale[];
}

export async function upsertProjectLocale(
  supabase: IDatabaseClient,
  locale: Omit<ProjectLocale, "created_at">
): Promise<ProjectLocale> {
  const { data, error } = await supabase
    .from("project_locales")
    .upsert(locale, { onConflict: "code" })
    .select("code, label, is_default, sort_order")
    .single();

  if (error) throw error;
  return data as ProjectLocale;
}

export async function deleteProjectLocale(
  supabase: IDatabaseClient,
  code: string
): Promise<void> {
  const { error } = await supabase.from("project_locales").delete().eq("code", code);
  if (error) throw error;
}

export async function adminAddWorkspaceMember(
  supabase: IDatabaseClient,
  workspaceId: string,
  userId: string,
  role: NonOwnerRole,
  reason?: string
): Promise<AdminWorkspaceMember> {
  const { data, error } = await supabase.rpc("admin_add_workspace_member", {
    p_workspace_id: workspaceId,
    p_user_id: userId,
    p_role: role,
    p_reason: reason ?? null,
  });
  if (error) throw error;
  return data as AdminWorkspaceMember;
}

export async function adminRemoveWorkspaceMember(
  supabase: IDatabaseClient,
  workspaceId: string,
  membershipId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_remove_workspace_member", {
    p_workspace_id: workspaceId,
    p_membership_id: membershipId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminChangeWorkspaceMemberRole(
  supabase: IDatabaseClient,
  workspaceId: string,
  membershipId: string,
  role: Role,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_change_workspace_member_role", {
    p_workspace_id: workspaceId,
    p_membership_id: membershipId,
    p_role: role,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminListAuditLogs(
  supabase: IDatabaseClient,
  params: {
    limit?: number;
    offset?: number;
    action?: string;
    targetType?: string;
    adminId?: string;
  }
): Promise<AdminAuditLogListResult> {
  const { data, error } = await supabase.rpc("admin_list_audit_logs", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
    p_action: params.action ?? null,
    p_target_type: params.targetType ?? null,
    p_admin_id: params.adminId ?? null,
  });
  if (error) throw error;
  const result = data as AdminAuditLogListResult;
  return { total: result.total, logs: result.logs ?? [] };
}

export async function adminListUsageEvents(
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
  const { data, error } = await supabase.rpc("admin_list_usage_events", {
    p_limit: params.limit ?? 50,
    p_offset: params.offset ?? 0,
    p_workspace_id: params.workspaceId ?? null,
    p_user_id: params.userId ?? null,
    p_metric: params.metric ?? null,
    p_event_type: params.eventType ?? null,
    p_since: params.since ?? null,
    p_until: params.until ?? null,
  });
  if (error) throw error;
  const result = data as AdminUsageEventListResult;
  return { total: result.total, events: result.events ?? [] };
}

export async function adminGetUsageSummary(
  supabase: IDatabaseClient,
  params: { since?: string | null; limit?: number }
): Promise<AdminUsageSummary> {
  const { data, error } = await supabase.rpc("admin_get_usage_summary", {
    p_since: params.since === undefined ? undefined : params.since,
    p_limit: params.limit ?? 10,
  });
  if (error) throw error;
  const result = data as AdminUsageSummary;
  return {
    ...result,
    by_metric: result.by_metric ?? [],
    top_workspaces: result.top_workspaces ?? [],
  };
}

// ==========================================
// ADMIN PROMO CODE REPOSITORY
// ==========================================

export async function adminListPromoCodes(
  supabase: IDatabaseClient,
  params: { limit?: number; offset?: number; activeOnly?: boolean }
): Promise<AdminPromoCodeListResult> {
  let query = supabase
    .from("promo_codes")
    .select("*, referral_owner:profiles!referral_owner_user_id(full_name, email)", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(params.offset ?? 0, (params.offset ?? 0) + (params.limit ?? 50) - 1);

  if (params.activeOnly) {
    query = query.eq("is_active", true);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  return { total: count ?? 0, promoCodes: (data ?? []) as AdminPromoCode[] };
}

export async function adminGetPromoCodeById(
  supabase: IDatabaseClient,
  id: string
): Promise<AdminPromoCode | null> {
  const { data, error } = await supabase.from("promo_codes").select("*").eq("id", id).maybeSingle();

  if (error) throw error;
  return data as AdminPromoCode | null;
}

export async function adminSetPromoCodeActive(
  supabase: IDatabaseClient,
  id: string,
  isActive: boolean
): Promise<AdminPromoCode> {
  const { data, error } = await supabase
    .from("promo_codes")
    .update({ is_active: isActive })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data as AdminPromoCode;
}

export async function adminDeletePromoCode(
  supabase: IDatabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase.from("promo_codes").delete().eq("id", id);
  if (error) throw error;
}

export async function adminUpdatePromoCode(
  supabase: IDatabaseClient,
  id: string,
  input: {
    max_redemptions: number | null;
    expires_at: string | null;
    referral_owner_user_id: string | null;
  }
): Promise<AdminPromoCode> {
  const { data, error } = await supabase
    .from("promo_codes")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data as AdminPromoCode;
}

// ==========================================
// ADMIN REFERRAL REPOSITORY
// ==========================================

export async function adminListReferrals(
  supabase: IDatabaseClient,
  params: {
    limit?: number;
    offset?: number;
    status?: string;
    promoCodeId?: string;
    referrerUserId?: string;
  }
): Promise<AdminReferralListResult> {
  // Use service-role client so RLS on referrals/promo_codes does not filter rows.
  // The admin auth check is enforced by the caller (createAdminContext).
  const serviceSupabase = createServiceRoleDatabaseClient();

  let query = serviceSupabase
    .from("referrals")
    .select(
      `id, promo_code_id, referrer_user_id, referrer_workspace_id,
       referred_user_id, referred_workspace_id, subscription_id,
       status, reward_amount, reward_granted, created_at,
       promo_codes(code),
       referrer:profiles!referrals_referrer_user_id_fkey(email),
       referred:profiles!referrals_referred_user_id_fkey(email),
       referrer_workspace:workspaces!referrals_referrer_workspace_id_fkey(name),
       referred_workspace:workspaces!referrals_referred_workspace_id_fkey(name),
       subscriptions(status)`,
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(params.offset ?? 0, (params.offset ?? 0) + (params.limit ?? 50) - 1);

  if (params.status) query = query.eq("status", params.status);
  if (params.promoCodeId) query = query.eq("promo_code_id", params.promoCodeId);
  if (params.referrerUserId) query = query.eq("referrer_user_id", params.referrerUserId);

  const { data, error, count } = await query;
  if (error) throw error;

  const referrals: AdminReferral[] = ((data ?? []) as Record<string, unknown>[]).map((row) => {
    const promo = row.promo_codes as { code: string } | null;
    const referrerProfile = row.referrer as { email: string } | null;
    const referredProfile = row.referred as { email: string } | null;
    const referrerWs = row.referrer_workspace as { name: string } | null;
    const referredWs = row.referred_workspace as { name: string } | null;
    const sub = row.subscriptions as { status: string } | null;

    return {
      id: row.id as string,
      promo_code_id: row.promo_code_id as string,
      promo_code: promo?.code ?? null,
      referrer_user_id: row.referrer_user_id as string | null,
      referrer_email: referrerProfile?.email ?? null,
      referrer_workspace_id: row.referrer_workspace_id as string | null,
      referrer_workspace_name: referrerWs?.name ?? null,
      referred_user_id: row.referred_user_id as string | null,
      referred_email: referredProfile?.email ?? null,
      referred_workspace_id: row.referred_workspace_id as string | null,
      referred_workspace_name: referredWs?.name ?? null,
      subscription_id: row.subscription_id as string | null,
      subscription_status: sub?.status ?? null,
      status: row.status as AdminReferral["status"],
      reward_amount: row.reward_amount as number | null,
      reward_granted: row.reward_granted as boolean,
      created_at: row.created_at as string,
    };
  });

  return { total: count ?? 0, referrals };
}

export async function adminGetReferralPromoStats(
  supabase: IDatabaseClient
): Promise<AdminReferralPromoStats[]> {
  // Aggregate referrals per promo code with conversion rate and total revenue from subscriptions.
  const { data, error } = await supabase.rpc("admin_referral_promo_stats");
  if (error) throw error;
  return (data ?? []) as AdminReferralPromoStats[];
}

export async function adminGetReferralInfluencerStats(
  supabase: IDatabaseClient
): Promise<AdminReferralInfluencerStats[]> {
  const { data, error } = await supabase.rpc("admin_referral_influencer_stats");
  if (error) throw error;
  return (data ?? []) as AdminReferralInfluencerStats[];
}

// ==========================================
// ADMIN SUBSCRIPTION CANCELLATION REPOSITORY
// ==========================================

export async function adminCancelSubscriptionInDB(
  supabase: IDatabaseClient,
  subscriptionId: string,
  cancelImmediately: boolean,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_cancel_subscription", {
    p_subscription_id: subscriptionId,
    p_cancel_immediately: cancelImmediately,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}

export async function adminReactivateSubscriptionInDB(
  supabase: IDatabaseClient,
  subscriptionId: string,
  reason?: string
): Promise<void> {
  const { error } = await supabase.rpc("admin_reactivate_subscription", {
    p_subscription_id: subscriptionId,
    p_reason: reason ?? null,
  });
  if (error) throw error;
}
