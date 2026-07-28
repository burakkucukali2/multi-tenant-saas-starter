export const STATIC_METADATA_PAGE_KEYS = [
  "home",
  "login",
  "forgotPassword",
  "resetPassword",
  "verify2fa",
  "onboarding",
  "platformOnboarding",
  "banned",
  "deleted",
  "inviteAccept",
  "themeCheckPage",
  "privacy",
  "terms",
  "workspaces",
  "admin",
  "adminAuditLogs",
  "adminBilling",
  "adminPlans",
  "adminPromoCodes",
  "adminReferrals",
  "adminUsage",
  "adminUsers",
  "adminWorkspaces",
  "adminEnterprise",
  "adminLegal",
  "adminPlatformAdmins",
  "profile",
] as const;

export const DYNAMIC_METADATA_PAGE_KEYS = [
  "workspaceDashboard",
  "workspaceProjects",
  "workspaceSettings",
  "workspaceBilling",
  "workspacePaymentMethods",
  "workspaceInvoices",
] as const;

export type StaticMetadataPageKey = (typeof STATIC_METADATA_PAGE_KEYS)[number];
export type DynamicMetadataPageKey = (typeof DYNAMIC_METADATA_PAGE_KEYS)[number];
export type MetadataPageKey = StaticMetadataPageKey | DynamicMetadataPageKey;

export type BuildLocalizedPageMetadataArgs =
  | { locale: string; page: StaticMetadataPageKey }
  | { locale: string; page: DynamicMetadataPageKey; slug: string };
