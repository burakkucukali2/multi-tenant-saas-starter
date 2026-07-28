import { NonOwnerRole, Role } from "@lib/rbac/types";

// ==========================================
// ADMIN MODULE TYPES
// ==========================================

export type AdminStats = {
  total_users: number;
  total_workspaces: number;
  total_memberships: number;
  active_subscriptions: number;
  past_due: number;
  total_invites_sent: number;
  pending_invites: number;
};

export type AdminUser = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  deleted_at: string | null;
  workspace_count: number;
  is_admin: boolean;
  is_banned: boolean;
  ban_reason: string | null;
  auth_providers: string[];
  has_profile: boolean;
};

export type AdminUserListResult = {
  total: number;
  users: AdminUser[];
};

export type AdminWorkspace = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  member_count: number;
  subscription_status: "active" | "trialing" | "past_due" | "canceled" | "incomplete" | null;
  stripe_customer_id: string | null;
  current_period_end: string | null;
  plan_name: string | null;
  price_amount: number | null;
  currency: string | null;
  plan_interval: "month" | "year" | null;
  is_banned: boolean;
  ban_reason: string | null;
};

export type AdminWorkspaceListResult = {
  total: number;
  workspaces: AdminWorkspace[];
};

export type AdminSubscription = {
  id: string;
  status: "active" | "trialing" | "past_due" | "canceled" | "incomplete";
  stripe_subscription_id: string;
  stripe_customer_id: string;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  trial_end: string | null;
  default_stripe_payment_method_id: string | null;
  last_failed_invoice_id: string | null;
  last_payment_failed_at: string | null;
  created_at: string;
  workspace_id: string;
  workspace_name: string;
  workspace_slug: string;
  plan_id: string;
  plan_name: string;
  price_amount: number | null;
  currency: string;
  plan_interval: "month" | "year";
};

export type AdminSubscriptionListResult = {
  total: number;
  subscriptions: AdminSubscription[];
};

export type AdminWorkspaceMember = {
  id: string;
  role: Role;
  created_at: string;
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
};

// ==========================================
// ADMIN OVERVIEW VIEW MODELS (UI-ready shapes)
// ==========================================

export type StatsViewModel = {
  totalUsers: string;
  totalWorkspaces: string;
  activeSubs: string;
  pastDue: number;
  pastDueLabel: string;
  pendingInvites: string;
  totalInvitesSent: string;
  totalMemberships: string;
  avgMembershipsPerWorkspace: string;
};

export type SubscriptionViewModel = {
  id: string;
  workspaceName: string;
  planLabel: string;
  status: AdminSubscription["status"];
  createdAt: string;
};

export type AdminWorkspaceInvite = {
  id: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
  expires_at: string;
};

export type AdminWorkspaceDetail = {
  workspace: {
    id: string;
    name: string;
    slug: string;
    created_at: string;
    created_by: string | null;
    is_banned: boolean;
    ban_reason: string | null;
  };
  members: AdminWorkspaceMember[];
  subscription: AdminSubscription | null;
  invites: AdminWorkspaceInvite[];
};

export type AdminUserWorkspace = {
  id: string;
  name: string;
  slug: string;
  role: string;
  joined_at: string;
};

export type AdminUserDetail = {
  profile: {
    id: string;
    email: string;
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
    deleted_at: string | null;
    is_banned: boolean;
    ban_reason: string | null;
  };
  workspaces: AdminUserWorkspace[];
  is_admin: boolean;
};

// ==========================================
// AUDIT LOG TYPES
// ==========================================

export type AdminAuditLog = {
  id: string;
  action: string;
  target_type: "user" | "workspace" | "subscription";
  target_id: string;
  target_label: string | null;
  reason: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  admin_email: string | null;
  admin_name: string | null;
};

export type AdminAuditLogListResult = {
  total: number;
  logs: AdminAuditLog[];
};

export type AdminBanAction = {
  targetId: string;
  reason?: string;
};

export type AdminAddMemberInput = {
  workspaceId: string;
  userId: string;
  role: NonOwnerRole;
  reason?: string;
};

export type AdminRemoveMemberInput = {
  workspaceId: string;
  membershipId: string;
  reason?: string;
};

export type AdminChangeMemberRoleInput = {
  workspaceId: string;
  membershipId: string;
  role: Role;
  reason?: string;
};

export type ProjectLocale = {
  code: string;
  label: string;
  is_default: boolean;
  sort_order: number;
};

export type AdminPlan = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  name_i18n: Record<string, string> | null;
  description_i18n: Record<string, string> | null;
  billing_model: "seat_based" | "usage_based" | "credit_based" | "tier_based";
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  price_amount: number | null;
  currency: string;
  interval: "month" | "year";
  features: Record<string, unknown>;
  limits: Record<string, unknown>;
  features_i18n: Record<string, Record<string, unknown>> | null;
  limits_i18n: Record<string, Record<string, unknown>> | null;
  is_active: boolean;
  yearly_discount_percentage: number | null;
  created_at: string;
  updated_at: string;
};

export type AdminPlanListResult = {
  plans: AdminPlan[];
};

export type AdminBillingSettings = {
  yearly_discount_percentage: number | null;
};

export type AdminPlansData = {
  plans: AdminPlan[];
  billingSettings: AdminBillingSettings;
};

export type AdminPlanInput = {
  name: string;
  slug: string;
  description: string | null;
  name_i18n: Record<string, string> | null;
  description_i18n: Record<string, string> | null;
  billing_model: "seat_based" | "usage_based" | "credit_based" | "tier_based";
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  price_amount: number | null;
  currency: string;
  interval: "month" | "year";
  features: Record<string, unknown>;
  limits: Record<string, unknown>;
  features_i18n: Record<string, Record<string, unknown>> | null;
  limits_i18n: Record<string, Record<string, unknown>> | null;
  is_active: boolean;
  yearly_discount_percentage?: number | null;
};

export type AdminPlansPageData = {
  plans: AdminPlan[];
  billingSettings: AdminBillingSettings;
  locales: ProjectLocale[];
};

// ==========================================
// ADMIN PROMO CODE TYPES
// ==========================================

export type AdminPromoCode = {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  stripe_coupon_id: string | null;
  stripe_promotion_code_id: string | null;
  max_redemptions: number | null;
  current_redemptions: number;
  expires_at: string | null;
  is_active: boolean;
  referral_owner_user_id: string | null;
  referral_owner_workspace_id: string | null;
  referral_owner: { full_name: string | null; email: string } | null;
  created_by: string | null;
  created_at: string;
};

export type AdminPromoCodeInput = {
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  max_redemptions: number | null;
  expires_at: string | null;
};

export type AdminPromoCodeUpdateInput = {
  max_redemptions: number | null;
  expires_at: string | null;
  referral_owner_user_id: string | null;
};

export type AdminPromoCodeListResult = {
  total: number;
  promoCodes: AdminPromoCode[];
};

// ==========================================
// USAGE OBSERVABILITY TYPES
// ==========================================

export type AdminUsageEvent = {
  id: string;
  workspace_id: string;
  workspace_name: string | null;
  workspace_slug: string | null;
  user_id: string | null;
  user_email: string | null;
  user_name: string | null;
  event_type: string;
  event_id: string;
  metric: string;
  value: number;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type AdminUsageEventListResult = {
  total: number;
  events: AdminUsageEvent[];
};

export type AdminUsageMetricBreakdown = {
  metric: string;
  event_count: number;
  total_value: number;
};

export type AdminUsageTopWorkspace = {
  workspace_id: string;
  workspace_name: string | null;
  workspace_slug: string | null;
  workspace_is_banned: boolean | null;
  event_count: number;
  total_value: number;
  distinct_metrics: number;
};

export type AdminUsageSummary = {
  since: string | null;
  total_events: number;
  unique_workspaces: number;
  by_metric: AdminUsageMetricBreakdown[];
  top_workspaces: AdminUsageTopWorkspace[];
};

export type AdminOverviewAnalyticsPayload = {
  stats: AdminStats;
  usageSummary: AdminUsageSummary | null;
  subscriptions: AdminSubscription[];
  workspaces: AdminWorkspace[];
  usageWindowKey: string;
};

// ==========================================
// ADMIN REFERRAL TYPES
// ==========================================

export type AdminReferral = {
  id: string;
  promo_code_id: string;
  promo_code: string | null;
  referrer_user_id: string | null;
  referrer_email: string | null;
  referrer_workspace_id: string | null;
  referrer_workspace_name: string | null;
  referred_user_id: string | null;
  referred_email: string | null;
  referred_workspace_id: string | null;
  referred_workspace_name: string | null;
  subscription_id: string | null;
  subscription_status: string | null;
  status: "pending" | "converted" | "rewarded";
  reward_amount: number | null;
  reward_granted: boolean;
  created_at: string;
};

export type AdminReferralListResult = {
  total: number;
  referrals: AdminReferral[];
};

export type AdminReferralPromoStats = {
  promo_code_id: string;
  promo_code: string;
  total_referrals: number;
  total_converted: number;
  conversion_rate: number;
  total_revenue: number;
};

export type AdminReferralInfluencerStats = {
  referrer_user_id: string;
  referrer_email: string | null;
  referrer_workspace_id: string | null;
  referrer_workspace_name: string | null;
  total_referrals: number;
  total_converted: number;
  total_revenue: number;
};
