export {
  adminQueryKeys,
  promoQueryKeys,
  referralQueryKeys,
} from "@modules/admin/hooks/_shared/queryKeys";

export {
  useAdminUserDetail,
  useAdminAuditLogs,
} from "@modules/admin/hooks/user/useAdminUserDetail";
export { useAdminUserActions } from "@modules/admin/hooks/user/useAdminUserActions";

export { useAdminWorkspaceDetail } from "@modules/admin/hooks/workspace/useAdminWorkspaceDetail";
export {
  useAdminWorkspaceActions,
  useAdminWorkspaceMemberMutations,
} from "@modules/admin/hooks/workspace/useAdminWorkspaceActions";

export { useAdminBillingSettings } from "@modules/admin/hooks/billing/useAdminBilling";
export { useAdminBillingSettingsMutation } from "@modules/admin/hooks/billing/useAdminBillingMutation";

export { useAdminPlans } from "@modules/admin/hooks/plan/useAdminPlans";
export { useAdminPlanMutations } from "@modules/admin/hooks/plan/useAdminPlanMutations";
export { useProjectLocales } from "@modules/admin/hooks/plan/useProjectLocales";

export { useAdminPromoCodes } from "@modules/admin/hooks/promo/useAdminPromoCodes";
export { useAdminPromoCodeMutations } from "@modules/admin/hooks/promo/useAdminPromoMutations";

export { useAdminReferrals } from "@modules/admin/hooks/referral/useAdminReferrals";
export {
  useAdminReferralPromoStats,
  useAdminReferralInfluencerStats,
} from "@modules/admin/hooks/referral/useAdminReferralStats";

export type {
  AdminUserDetail,
  AdminWorkspaceDetail,
  AdminAuditLog,
  ProjectLocale,
  AdminReferralListResult,
  AdminReferralPromoStats,
  AdminReferralInfluencerStats,
} from "@modules/admin/types";
