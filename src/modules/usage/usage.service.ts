import { getActiveSubscription } from "@modules/billing/billing.repository";
import type { Subscription } from "@modules/billing/types";
import type { IDatabaseClient } from "@services/interfaces/database";

import {
  getPlanLimits,
  getUsageForPeriod,
  listRecentEvents,
  listUsageForPeriod,
  trackUsageRPC,
} from "./usage.repository";
import type {
  TrackUsageParams,
  UsageAggregate,
  UsageEvent,
  UsageLimitCheck,
  UsagePeriod,
} from "./types";

/**
 * Record a usage event and increment the matching aggregate in one transaction.
 * Idempotent: passing the same `eventId` twice counts once.
 * Returns `true` when the event was counted, `false` when it was a duplicate.
 */
export async function trackUsageService(
  supabase: IDatabaseClient,
  params: TrackUsageParams
): Promise<boolean> {
  const metric = params.metric?.trim();
  const eventId = params.eventId?.trim();
  const eventType = params.eventType?.trim();

  if (!metric) throw new Error("metric is required");
  if (!eventId) throw new Error("eventId is required");
  if (!eventType) throw new Error("eventType is required");

  if (typeof params.value !== "number" || !Number.isFinite(params.value)) {
    throw new Error("value must be a finite number");
  }
  if (params.value < 0) throw new Error("value must be non-negative");

  const subscription = await getActiveSubscription(supabase, params.workspaceId);
  const period = resolveBillingPeriod(subscription);

  return trackUsageRPC(supabase, {
    workspaceId: params.workspaceId,
    userId: params.userId ?? null,
    eventType,
    eventId,
    metric,
    value: Math.trunc(params.value),
    metadata: params.metadata ?? {},
    subscriptionId: period.subscriptionId,
    periodStart: period.periodStart,
    periodEnd: period.periodEnd,
  });
}

/**
 * Returns current usage and the configured plan limit for a single metric,
 * scoped to the active billing period.
 */
export async function checkUsageLimitService(
  supabase: IDatabaseClient,
  workspaceId: string,
  metric: string
): Promise<UsageLimitCheck> {
  const metricKey = metric?.trim();
  if (!metricKey) throw new Error("metric is required");

  const subscription = await getActiveSubscription(supabase, workspaceId);
  const period = resolveBillingPeriod(subscription);

  const [aggregate, limits] = await Promise.all([
    getUsageForPeriod(supabase, workspaceId, metricKey, period.periodStart),
    subscription ? getPlanLimits(supabase, subscription.plan_id) : Promise.resolve(null),
  ]);

  const current = Number(aggregate?.quantity ?? 0);
  const limit = resolveMetricLimit(limits, metricKey);
  const remaining = limit === null ? null : Math.max(0, limit - current);
  const exceeded = limit === null ? false : current >= limit;

  return {
    metric: metricKey,
    current,
    limit,
    remaining,
    exceeded,
    periodStart: period.periodStart,
    periodEnd: period.periodEnd,
  };
}

/**
 * All aggregates for the workspace in the current billing period, keyed by metric.
 */
export async function getWorkspaceUsageService(
  supabase: IDatabaseClient,
  workspaceId: string
): Promise<{ period: UsagePeriod; aggregates: UsageAggregate[] }> {
  const subscription = await getActiveSubscription(supabase, workspaceId);
  const period = resolveBillingPeriod(subscription);
  const aggregates = await listUsageForPeriod(supabase, workspaceId, period.periodStart);
  return { period, aggregates };
}

export async function listRecentEventsService(
  supabase: IDatabaseClient,
  workspaceId: string,
  limit = 50
): Promise<UsageEvent[]> {
  return listRecentEvents(supabase, workspaceId, limit);
}

/**
 * Use the subscription's current billing period when one exists, otherwise
 * fall back to a UTC calendar-month window so workspaces without a
 * subscription still get a deterministic aggregation bucket.
 */
export function resolveBillingPeriod(subscription: Subscription | null): UsagePeriod {
  if (subscription) {
    return {
      periodStart: subscription.current_period_start,
      periodEnd: subscription.current_period_end,
      subscriptionId: subscription.id,
    };
  }

  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));

  return {
    periodStart: start.toISOString(),
    periodEnd: end.toISOString(),
    subscriptionId: null,
  };
}

/**
 * Plan limits are jsonb maps. A missing key or the sentinel -1 mean "unlimited",
 * represented here as `null`.
 */
function resolveMetricLimit(
  limits: Record<string, number> | null,
  metric: string
): number | null {
  if (!limits) return null;
  const raw = limits[metric];
  if (raw === undefined || raw === null) return null;
  if (raw === -1) return null;
  return Number(raw);
}
