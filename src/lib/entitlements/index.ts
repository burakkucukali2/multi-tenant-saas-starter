import type { Plan, Subscription } from "@modules/billing/types";
import type { EnterpriseEntitlementOverrides } from "@modules/enterprise/types";

export type UsageLimits = {
  maxSeats: number;
  maxProjects: number;
  maxStorageGb: number;
};

export type EntitlementContext = {
  subscription: Subscription | null;
  plan: Pick<Plan, "slug" | "limits" | "features"> | null;
  enterpriseOverrides?: EnterpriseEntitlementOverrides | null;
};

const FREE_LIMITS: UsageLimits = {
  maxSeats: 1,
  maxProjects: 1,
  maxStorageGb: 1,
};

function isUnlimited(value: number): boolean {
  return value === -1;
}

export function getUsageLimits(ctx: EntitlementContext): UsageLimits {
  const limits = ctx.plan?.limits;
  const overrides = ctx.enterpriseOverrides ?? {};

  const baseSeatLimit = typeof limits?.["max_seats"] === "number" ? limits["max_seats"] : FREE_LIMITS.maxSeats;
  const baseProjectLimit = typeof limits?.["max_projects"] === "number" ? limits["max_projects"] : FREE_LIMITS.maxProjects;
  const baseStorageLimit = typeof limits?.["max_storage_gb"] === "number" ? limits["max_storage_gb"] : FREE_LIMITS.maxStorageGb;

  return {
    maxSeats: typeof overrides.max_seats === "number" ? overrides.max_seats : baseSeatLimit,
    maxProjects: typeof overrides.max_projects === "number" ? overrides.max_projects : baseProjectLimit,
    maxStorageGb: typeof overrides.max_storage_gb === "number" ? overrides.max_storage_gb : baseStorageLimit,
  };
}

export function canCreateProject(ctx: EntitlementContext, currentProjectCount: number): boolean {
  if (!isSubscriptionActive(ctx)) return false;
  const { maxProjects } = getUsageLimits(ctx);
  if (isUnlimited(maxProjects)) return true;
  return currentProjectCount < maxProjects;
}

export function canAddMember(ctx: EntitlementContext, currentMemberCount: number): boolean {
  if (!isSubscriptionActive(ctx)) return false;
  const { maxSeats } = getUsageLimits(ctx);
  if (isUnlimited(maxSeats)) return true;
  return currentMemberCount < maxSeats;
}

export function canUseApi(ctx: EntitlementContext): boolean {
  return isSubscriptionActive(ctx);
}

function resolveFeature(ctx: EntitlementContext, key: string): boolean {
  const overrides = ctx.enterpriseOverrides ?? {};
  if (typeof overrides[key] === "boolean") return overrides[key] as boolean;
  const features = ctx.plan?.features as Record<string, unknown> | undefined;
  return features?.[key] === true;
}

export function canUseAnalytics(ctx: EntitlementContext): boolean {
  return isSubscriptionActive(ctx) && resolveFeature(ctx, "analytics");
}

export function canUseSso(ctx: EntitlementContext): boolean {
  return isSubscriptionActive(ctx) && resolveFeature(ctx, "sso");
}

export function hasAuditLogs(ctx: EntitlementContext): boolean {
  return isSubscriptionActive(ctx) && resolveFeature(ctx, "audit_logs");
}

export function hasPrioritySupport(ctx: EntitlementContext): boolean {
  return isSubscriptionActive(ctx) && resolveFeature(ctx, "priority_support");
}

export function hasCustomContracts(ctx: EntitlementContext): boolean {
  return isSubscriptionActive(ctx) && resolveFeature(ctx, "custom_contracts");
}

export function isEnterprise(ctx: EntitlementContext): boolean {
  return !!ctx.enterpriseOverrides;
}

export function isSubscriptionActive(ctx: EntitlementContext): boolean {
  if (!ctx.subscription) return false;
  const { status, grace_period_ends_at } = ctx.subscription;
  if (status === "active" || status === "trialing" || status === "upgrade_pending") return true;
  if (status === "past_due" && grace_period_ends_at) {
    return new Date(grace_period_ends_at) > new Date();
  }
  return false;
}

export function isInGracePeriod(ctx: EntitlementContext): boolean {
  if (!ctx.subscription) return false;
  const { status, grace_period_ends_at } = ctx.subscription;
  return (
    status === "past_due" &&
    !!grace_period_ends_at &&
    new Date(grace_period_ends_at) > new Date()
  );
}

export function isScheduledForDowngrade(ctx: EntitlementContext): boolean {
  return !!ctx.subscription?.scheduled_plan_id;
}

export function projectExceedsLimit(ctx: EntitlementContext, currentProjectCount: number): boolean {
  const { maxProjects } = getUsageLimits(ctx);
  if (isUnlimited(maxProjects)) return false;
  return currentProjectCount > maxProjects;
}

export function memberExceedsLimit(ctx: EntitlementContext, currentMemberCount: number): boolean {
  const { maxSeats } = getUsageLimits(ctx);
  if (isUnlimited(maxSeats)) return false;
  return currentMemberCount > maxSeats;
}
