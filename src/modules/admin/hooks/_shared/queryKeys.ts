export const adminQueryKeys = {
  all: ["admin"] as const,
  users: () => [...adminQueryKeys.all, "user"] as const,
  userDetail: (userId: string) => [...adminQueryKeys.users(), userId] as const,
  workspaces: () => [...adminQueryKeys.all, "workspace"] as const,
  workspaceDetail: (workspaceId: string) => [...adminQueryKeys.workspaces(), workspaceId] as const,
  auditLogs: (params: Record<string, unknown>) => [...adminQueryKeys.all, "audit-logs", params] as const,
  plans: () => [...adminQueryKeys.all, "plans"] as const,
  billingSettings: () => [...adminQueryKeys.all, "billing-settings"] as const,
};

export const promoQueryKeys = {
  all: ["admin", "promo-codes"] as const,
  list: (params: Record<string, unknown>) => [...promoQueryKeys.all, params] as const,
};

export const referralQueryKeys = {
  all: ["admin", "referrals"] as const,
  list: (params: Record<string, unknown>) => [...referralQueryKeys.all, params] as const,
  promoStats: () => [...referralQueryKeys.all, "promo-stats"] as const,
  influencerStats: () => [...referralQueryKeys.all, "influencer-stats"] as const,
};
