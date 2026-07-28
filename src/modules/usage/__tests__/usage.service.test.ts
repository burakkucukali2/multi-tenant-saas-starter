import {
  checkUsageLimitService,
  getWorkspaceUsageService,
  resolveBillingPeriod,
  trackUsageService,
} from "../usage.service";
import type { Subscription } from "@modules/billing/types";

jest.mock("../usage.repository", () => ({
  getPlanLimits: jest.fn(),
  getUsageForPeriod: jest.fn(),
  listRecentEvents: jest.fn(),
  listUsageForPeriod: jest.fn(),
  trackUsageRPC: jest.fn(),
}));

jest.mock("@modules/billing/billing.repository", () => ({
  getActiveSubscription: jest.fn(),
}));

import {
  getPlanLimits,
  getUsageForPeriod,
  listUsageForPeriod,
  trackUsageRPC,
} from "../usage.repository";
import { getActiveSubscription } from "@modules/billing/billing.repository";

const mockGetSubscription = getActiveSubscription as jest.MockedFunction<typeof getActiveSubscription>;
const mockTrackRPC = trackUsageRPC as jest.MockedFunction<typeof trackUsageRPC>;
const mockGetUsage = getUsageForPeriod as jest.MockedFunction<typeof getUsageForPeriod>;
const mockGetLimits = getPlanLimits as jest.MockedFunction<typeof getPlanLimits>;
const mockListUsage = listUsageForPeriod as jest.MockedFunction<typeof listUsageForPeriod>;

const supabase = {} as Parameters<typeof trackUsageService>[0];

const activeSubscription: Subscription = {
  id: "sub-1",
  workspace_id: "ws-1",
  plan_id: "plan-1",
  stripe_subscription_id: "stripe-sub-1",
  stripe_customer_id: "stripe-cust-1",
  status: "active",
  current_period_start: "2024-01-01T00:00:00Z",
  current_period_end: "2024-02-01T00:00:00Z",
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
};

describe("resolveBillingPeriod", () => {
  it("uses subscription period when subscription exists", () => {
    const period = resolveBillingPeriod(activeSubscription);
    expect(period.periodStart).toBe("2024-01-01T00:00:00Z");
    expect(period.periodEnd).toBe("2024-02-01T00:00:00Z");
    expect(period.subscriptionId).toBe("sub-1");
  });

  it("falls back to UTC calendar month when no subscription", () => {
    const period = resolveBillingPeriod(null);
    expect(period.subscriptionId).toBeNull();

    const start = new Date(period.periodStart);
    const end = new Date(period.periodEnd);

    expect(start.getUTCDate()).toBe(1);
    expect(end.getUTCDate()).toBe(1);
    expect(end > start).toBe(true);
    expect(end.getUTCMonth()).toBe((start.getUTCMonth() + 1) % 12);
  });

  it("fallback period starts at beginning of current UTC month", () => {
    const period = resolveBillingPeriod(null);
    const start = new Date(period.periodStart);
    expect(start.getUTCDate()).toBe(1);
    expect(start.getUTCHours()).toBe(0);
    expect(start.getUTCMinutes()).toBe(0);
  });
});

describe("trackUsageService", () => {
  beforeEach(() => jest.clearAllMocks());

  const validParams = {
    workspaceId: "ws-1",
    userId: "user-1",
    eventType: "api_call",
    eventId: "evt-1",
    metric: "api_calls",
    value: 1,
    metadata: {},
  };

  it("tracks usage and returns true when event is new", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockTrackRPC.mockResolvedValueOnce(true);

    const result = await trackUsageService(supabase, validParams);
    expect(result).toBe(true);
  });

  it("returns false for duplicate eventId (idempotent)", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockTrackRPC.mockResolvedValueOnce(false);

    const result = await trackUsageService(supabase, validParams);
    expect(result).toBe(false);
  });

  it("throws when metric is empty", async () => {
    await expect(trackUsageService(supabase, { ...validParams, metric: "" })).rejects.toThrow(
      "metric is required"
    );
    expect(mockTrackRPC).not.toHaveBeenCalled();
  });

  it("throws when metric is whitespace only", async () => {
    await expect(
      trackUsageService(supabase, { ...validParams, metric: "   " })
    ).rejects.toThrow("metric is required");
  });

  it("throws when eventId is empty", async () => {
    await expect(
      trackUsageService(supabase, { ...validParams, eventId: "" })
    ).rejects.toThrow("eventId is required");
  });

  it("throws when eventType is empty", async () => {
    await expect(
      trackUsageService(supabase, { ...validParams, eventType: "" })
    ).rejects.toThrow("eventType is required");
  });

  it("throws for non-finite value", async () => {
    await expect(
      trackUsageService(supabase, { ...validParams, value: Infinity })
    ).rejects.toThrow("value must be a finite number");
    await expect(
      trackUsageService(supabase, { ...validParams, value: NaN })
    ).rejects.toThrow("value must be a finite number");
  });

  it("throws for negative value", async () => {
    await expect(
      trackUsageService(supabase, { ...validParams, value: -1 })
    ).rejects.toThrow("value must be non-negative");
  });

  it("truncates decimal values", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockTrackRPC.mockResolvedValueOnce(true);

    await trackUsageService(supabase, { ...validParams, value: 3.7 });

    expect(mockTrackRPC).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({ value: 3 })
    );
  });

  it("passes metadata and correct period when subscription exists", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockTrackRPC.mockResolvedValueOnce(true);
    const meta = { source: "api" };

    await trackUsageService(supabase, { ...validParams, metadata: meta });

    expect(mockTrackRPC).toHaveBeenCalledWith(supabase, expect.objectContaining({
      subscriptionId: "sub-1",
      periodStart: "2024-01-01T00:00:00Z",
      metadata: meta,
    }));
  });

  it("uses null subscriptionId when no subscription", async () => {
    mockGetSubscription.mockResolvedValueOnce(null);
    mockTrackRPC.mockResolvedValueOnce(true);

    await trackUsageService(supabase, validParams);

    expect(mockTrackRPC).toHaveBeenCalledWith(supabase, expect.objectContaining({
      subscriptionId: null,
    }));
  });
});

describe("checkUsageLimitService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns usage with limit when subscription and plan limits exist", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockGetUsage.mockResolvedValueOnce({ quantity: 40 } as ReturnType<typeof getUsageForPeriod> extends Promise<infer T> ? T : never);
    mockGetLimits.mockResolvedValueOnce({ api_calls: 100 });

    const result = await checkUsageLimitService(supabase, "ws-1", "api_calls");

    expect(result.metric).toBe("api_calls");
    expect(result.current).toBe(40);
    expect(result.limit).toBe(100);
    expect(result.remaining).toBe(60);
    expect(result.exceeded).toBe(false);
  });

  it("returns exceeded=true when usage meets limit", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockGetUsage.mockResolvedValueOnce({ quantity: 100 } as ReturnType<typeof getUsageForPeriod> extends Promise<infer T> ? T : never);
    mockGetLimits.mockResolvedValueOnce({ api_calls: 100 });

    const result = await checkUsageLimitService(supabase, "ws-1", "api_calls");

    expect(result.exceeded).toBe(true);
    expect(result.remaining).toBe(0);
  });

  it("returns null limit when plan has unlimited (-1) metric", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockGetUsage.mockResolvedValueOnce({ quantity: 999 } as ReturnType<typeof getUsageForPeriod> extends Promise<infer T> ? T : never);
    mockGetLimits.mockResolvedValueOnce({ api_calls: -1 });

    const result = await checkUsageLimitService(supabase, "ws-1", "api_calls");

    expect(result.limit).toBeNull();
    expect(result.remaining).toBeNull();
    expect(result.exceeded).toBe(false);
  });

  it("returns null limit when no subscription", async () => {
    mockGetSubscription.mockResolvedValueOnce(null);
    mockGetUsage.mockResolvedValueOnce(null);

    const result = await checkUsageLimitService(supabase, "ws-1", "api_calls");

    expect(result.limit).toBeNull();
    expect(result.exceeded).toBe(false);
  });

  it("returns 0 current usage when no usage aggregate", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockGetUsage.mockResolvedValueOnce(null);
    mockGetLimits.mockResolvedValueOnce({ api_calls: 50 });

    const result = await checkUsageLimitService(supabase, "ws-1", "api_calls");

    expect(result.current).toBe(0);
    expect(result.remaining).toBe(50);
  });

  it("throws when metric is empty", async () => {
    await expect(checkUsageLimitService(supabase, "ws-1", "")).rejects.toThrow(
      "metric is required"
    );
  });

  it("returns null limit when metric not present in plan limits", async () => {
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockGetUsage.mockResolvedValueOnce(null);
    mockGetLimits.mockResolvedValueOnce({ other_metric: 100 });

    const result = await checkUsageLimitService(supabase, "ws-1", "api_calls");
    expect(result.limit).toBeNull();
  });
});

describe("getWorkspaceUsageService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns period and aggregates", async () => {
    const aggregates = [
      { metric: "api_calls", quantity: 50 },
      { metric: "storage", quantity: 10 },
    ];
    mockGetSubscription.mockResolvedValueOnce(activeSubscription);
    mockListUsage.mockResolvedValueOnce(aggregates as ReturnType<typeof listUsageForPeriod> extends Promise<infer T> ? T : never);

    const result = await getWorkspaceUsageService(supabase, "ws-1");

    expect(result.period.subscriptionId).toBe("sub-1");
    expect(result.aggregates).toEqual(aggregates);
  });

  it("returns empty aggregates when none exist", async () => {
    mockGetSubscription.mockResolvedValueOnce(null);
    mockListUsage.mockResolvedValueOnce([]);

    const result = await getWorkspaceUsageService(supabase, "ws-1");
    expect(result.aggregates).toEqual([]);
  });
});
