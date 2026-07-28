import {
  canAddMember,
  canCreateProject,
  canUseAnalytics,
  canUseSso,
  getUsageLimits,
  hasAuditLogs,
  isEnterprise,
  isInGracePeriod,
  isScheduledForDowngrade,
  isSubscriptionActive,
  memberExceedsLimit,
  projectExceedsLimit,
} from "../index";
import type { Subscription } from "@modules/billing/types";

import type { EntitlementContext } from "../index";

const FUTURE = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const PAST = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

function makeCtx(overrides: Partial<EntitlementContext> = {}): EntitlementContext {
  return {
    subscription: null,
    plan: null,
    ...overrides,
  };
}

function makeSub(overrides: Partial<Subscription> = {}): Subscription {
  return {
    id: "sub-1",
    workspace_id: "ws-1",
    plan_id: "plan-pro",
    stripe_subscription_id: "sub_stripe_1",
    stripe_customer_id: "cus_1",
    status: "active",
    current_period_start: PAST,
    current_period_end: FUTURE,
    cancel_at_period_end: false,
    trial_end: null,
    billing_interval: "month",
    scheduled_plan_id: null,
    scheduled_interval: null,
    scheduled_change_at: null,
    grace_period_ends_at: null,
    pending_upgrade_plan_id: null,
    pending_upgrade_invoice_id: null,
    default_stripe_payment_method_id: null,
    last_failed_invoice_id: null,
    last_payment_failed_at: null,
    ...overrides,
  };
}

function makePlan(limits: Record<string, number>, features: Record<string, unknown> = {}) {
  return { slug: "pro", limits, features };
}

describe("isSubscriptionActive", () => {
  it("returns false with no subscription", () => {
    expect(isSubscriptionActive(makeCtx())).toBe(false);
  });

  it("returns true for active status", () => {
    expect(isSubscriptionActive(makeCtx({ subscription: makeSub({ status: "active" }) }))).toBe(
      true
    );
  });

  it("returns true for trialing status", () => {
    expect(isSubscriptionActive(makeCtx({ subscription: makeSub({ status: "trialing" }) }))).toBe(
      true
    );
  });

  it("returns true for upgrade_pending status", () => {
    expect(
      isSubscriptionActive(makeCtx({ subscription: makeSub({ status: "upgrade_pending" }) }))
    ).toBe(true);
  });

  it("returns false for canceled status", () => {
    expect(isSubscriptionActive(makeCtx({ subscription: makeSub({ status: "canceled" }) }))).toBe(
      false
    );
  });

  it("returns true for past_due within grace period", () => {
    const ctx = makeCtx({
      subscription: makeSub({ status: "past_due", grace_period_ends_at: FUTURE }),
    });
    expect(isSubscriptionActive(ctx)).toBe(true);
  });

  it("returns false for past_due with expired grace period", () => {
    const ctx = makeCtx({
      subscription: makeSub({ status: "past_due", grace_period_ends_at: PAST }),
    });
    expect(isSubscriptionActive(ctx)).toBe(false);
  });

  it("returns false for past_due with no grace period", () => {
    const ctx = makeCtx({
      subscription: makeSub({ status: "past_due", grace_period_ends_at: null }),
    });
    expect(isSubscriptionActive(ctx)).toBe(false);
  });
});

describe("isInGracePeriod", () => {
  it("returns true when past_due with future grace_period_ends_at", () => {
    const ctx = makeCtx({
      subscription: makeSub({ status: "past_due", grace_period_ends_at: FUTURE }),
    });
    expect(isInGracePeriod(ctx)).toBe(true);
  });

  it("returns false when active", () => {
    const ctx = makeCtx({ subscription: makeSub({ status: "active" }) });
    expect(isInGracePeriod(ctx)).toBe(false);
  });

  it("returns false when grace period expired", () => {
    const ctx = makeCtx({
      subscription: makeSub({ status: "past_due", grace_period_ends_at: PAST }),
    });
    expect(isInGracePeriod(ctx)).toBe(false);
  });
});

describe("isScheduledForDowngrade", () => {
  it("returns true when scheduled_plan_id is set", () => {
    const ctx = makeCtx({
      subscription: makeSub({ scheduled_plan_id: "plan-starter" }),
    });
    expect(isScheduledForDowngrade(ctx)).toBe(true);
  });

  it("returns false when no scheduled plan", () => {
    expect(isScheduledForDowngrade(makeCtx({ subscription: makeSub() }))).toBe(false);
  });
});

describe("getUsageLimits", () => {
  it("returns FREE_LIMITS when no plan", () => {
    const limits = getUsageLimits(makeCtx());
    expect(limits.maxSeats).toBe(1);
    expect(limits.maxProjects).toBe(1);
    expect(limits.maxStorageGb).toBe(1);
  });

  it("maps plan limits correctly", () => {
    const ctx = makeCtx({
      plan: makePlan({ max_seats: 20, max_projects: -1, max_storage_gb: 100 }),
    });
    const limits = getUsageLimits(ctx);
    expect(limits.maxSeats).toBe(20);
    expect(limits.maxProjects).toBe(-1);
    expect(limits.maxStorageGb).toBe(100);
  });
});

describe("canCreateProject", () => {
  it("returns false with no subscription", () => {
    const ctx = makeCtx({ plan: makePlan({ max_projects: 10 }) });
    expect(canCreateProject(ctx, 5)).toBe(false);
  });

  it("returns true when under limit", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 20, max_projects: 10, max_storage_gb: 100 }),
    });
    expect(canCreateProject(ctx, 5)).toBe(true);
  });

  it("returns false when at limit", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 20, max_projects: 10, max_storage_gb: 100 }),
    });
    expect(canCreateProject(ctx, 10)).toBe(false);
  });

  it("returns true when unlimited (-1)", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 20, max_projects: -1, max_storage_gb: 100 }),
    });
    expect(canCreateProject(ctx, 9999)).toBe(true);
  });
});

describe("canAddMember", () => {
  it("returns false with inactive subscription", () => {
    const ctx = makeCtx({
      subscription: makeSub({ status: "canceled" }),
      plan: makePlan({ max_seats: 5, max_projects: 10, max_storage_gb: 10 }),
    });
    expect(canAddMember(ctx, 1)).toBe(false);
  });

  it("returns true when under seat limit", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 5, max_projects: 10, max_storage_gb: 10 }),
    });
    expect(canAddMember(ctx, 4)).toBe(true);
  });
});

describe("canUseAnalytics", () => {
  it("returns false without analytics feature", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 5, max_projects: 10, max_storage_gb: 10 }, {}),
    });
    expect(canUseAnalytics(ctx)).toBe(false);
  });

  it("returns true with analytics feature", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 20, max_projects: -1, max_storage_gb: 100 }, { analytics: true }),
    });
    expect(canUseAnalytics(ctx)).toBe(true);
  });
});

describe("canUseSso", () => {
  it("returns false without SSO feature", () => {
    const ctx = makeCtx({ subscription: makeSub(), plan: makePlan({}) });
    expect(canUseSso(ctx)).toBe(false);
  });

  it("returns true with SSO feature", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({}, { sso: true }),
    });
    expect(canUseSso(ctx)).toBe(true);
  });
});

describe("projectExceedsLimit", () => {
  it("returns false when unlimited", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 20, max_projects: -1, max_storage_gb: 100 }),
    });
    expect(projectExceedsLimit(ctx, 9999)).toBe(false);
  });

  it("returns true when over limit", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 5, max_projects: 10, max_storage_gb: 10 }),
    });
    expect(projectExceedsLimit(ctx, 11)).toBe(true);
  });

  it("returns false when at limit", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 5, max_projects: 10, max_storage_gb: 10 }),
    });
    expect(projectExceedsLimit(ctx, 10)).toBe(false);
  });
});

describe("memberExceedsLimit", () => {
  it("returns true when over seat limit", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: 5, max_projects: 10, max_storage_gb: 10 }),
    });
    expect(memberExceedsLimit(ctx, 6)).toBe(true);
  });

  it("returns false when unlimited", () => {
    const ctx = makeCtx({
      subscription: makeSub(),
      plan: makePlan({ max_seats: -1, max_projects: -1, max_storage_gb: -1 }),
    });
    expect(memberExceedsLimit(ctx, 9999)).toBe(false);
  });
});

describe("enterprise entitlement overrides", () => {
  const activeSub = makeSub({ status: "active" });

  it("overrides seat limit from base plan", () => {
    const ctx = makeCtx({
      subscription: activeSub,
      plan: makePlan({ max_seats: 20 }),
      enterpriseOverrides: { max_seats: 500 },
    });
    expect(getUsageLimits(ctx).maxSeats).toBe(500);
  });

  it("grants feature denied by base plan", () => {
    const ctx = makeCtx({
      subscription: activeSub,
      plan: makePlan({}, { sso: false }),
      enterpriseOverrides: { sso: true },
    });
    expect(canUseSso(ctx)).toBe(true);
  });

  it("denies feature granted by base plan when override is false", () => {
    const ctx = makeCtx({
      subscription: activeSub,
      plan: makePlan({}, { sso: true }),
      enterpriseOverrides: { sso: false },
    });
    expect(canUseSso(ctx)).toBe(false);
  });

  it("grants audit_logs via override", () => {
    const ctx = makeCtx({
      subscription: activeSub,
      plan: makePlan({}, { audit_logs: false }),
      enterpriseOverrides: { audit_logs: true },
    });
    expect(hasAuditLogs(ctx)).toBe(true);
  });

  it("isEnterprise returns true when overrides present", () => {
    const ctx = makeCtx({
      subscription: activeSub,
      plan: makePlan({}),
      enterpriseOverrides: {},
    });
    expect(isEnterprise(ctx)).toBe(true);
  });

  it("isEnterprise returns false without overrides", () => {
    const ctx = makeCtx({ subscription: activeSub, plan: makePlan({}) });
    expect(isEnterprise(ctx)).toBe(false);
  });

  it("workspace isolation: overrides from one ctx do not affect another", () => {
    const ctxA = makeCtx({
      subscription: activeSub,
      plan: makePlan({ max_seats: 5 }),
      enterpriseOverrides: { max_seats: 500, sso: true },
    });
    const ctxB = makeCtx({
      subscription: activeSub,
      plan: makePlan({ max_seats: 5 }),
    });
    expect(getUsageLimits(ctxA).maxSeats).toBe(500);
    expect(getUsageLimits(ctxB).maxSeats).toBe(5);
    expect(canUseSso(ctxA)).toBe(true);
    expect(canUseSso(ctxB)).toBe(false);
  });

  it("all features denied by canceled subscription even with overrides", () => {
    const ctx = makeCtx({
      subscription: makeSub({ status: "canceled" }),
      plan: makePlan({}),
      enterpriseOverrides: { sso: true, analytics: true },
    });
    expect(canUseSso(ctx)).toBe(false);
    expect(canUseAnalytics(ctx)).toBe(false);
  });
});

describe("yearly billing edge cases", () => {
  it("active yearly subscription has full access during the year", () => {
    const yearEnd = new Date(Date.now() + 200 * 24 * 60 * 60 * 1000).toISOString();
    const ctx = makeCtx({
      subscription: makeSub({
        status: "active",
        billing_interval: "year",
        current_period_end: yearEnd,
      }),
      plan: makePlan({ max_seats: 20, max_projects: -1, max_storage_gb: 100 }),
    });
    expect(isSubscriptionActive(ctx)).toBe(true);
    expect(canCreateProject(ctx, 50)).toBe(true);
  });

  it("yearly sub scheduled for downgrade still has active access", () => {
    const yearEnd = new Date(Date.now() + 200 * 24 * 60 * 60 * 1000).toISOString();
    const ctx = makeCtx({
      subscription: makeSub({
        status: "active",
        billing_interval: "year",
        current_period_end: yearEnd,
        scheduled_plan_id: "plan-starter",
      }),
      plan: makePlan({ max_seats: 20, max_projects: -1, max_storage_gb: 100 }),
    });
    expect(isSubscriptionActive(ctx)).toBe(true);
    expect(isScheduledForDowngrade(ctx)).toBe(true);
  });
});
