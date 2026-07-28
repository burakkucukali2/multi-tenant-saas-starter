import type { IDatabaseClient } from "@services/interfaces/database";

import type { UsageAggregate, UsageEvent } from "./types";

type TrackUsageRpcArgs = {
  workspaceId: string;
  userId: string | null;
  eventType: string;
  eventId: string;
  metric: string;
  value: number;
  metadata: Record<string, unknown>;
  subscriptionId: string | null;
  periodStart: string;
  periodEnd: string;
};

const USAGE_SELECT =
  "id, workspace_id, subscription_id, metric, quantity, recorded_at, period_start, period_end";

const USAGE_EVENT_SELECT =
  "id, workspace_id, user_id, event_type, event_id, metric, value, metadata, created_at";

export async function trackUsageRPC(
  supabase: IDatabaseClient,
  args: TrackUsageRpcArgs
): Promise<boolean> {
  const { data, error } = await supabase.rpc("track_usage", {
    p_workspace_id: args.workspaceId,
    p_user_id: args.userId,
    p_event_type: args.eventType,
    p_event_id: args.eventId,
    p_metric: args.metric,
    p_value: args.value,
    p_metadata: args.metadata,
    p_subscription_id: args.subscriptionId,
    p_period_start: args.periodStart,
    p_period_end: args.periodEnd,
  });

  if (error) throw error;
  return Boolean(data);
}

export async function getUsageForPeriod(
  supabase: IDatabaseClient,
  workspaceId: string,
  metric: string,
  periodStart: string
): Promise<UsageAggregate | null> {
  const { data, error } = await supabase
    .from("usage")
    .select(USAGE_SELECT)
    .eq("workspace_id", workspaceId)
    .eq("metric", metric)
    .eq("period_start", periodStart)
    .maybeSingle();

  if (error) throw error;
  return data as UsageAggregate | null;
}

export async function listUsageForPeriod(
  supabase: IDatabaseClient,
  workspaceId: string,
  periodStart: string
): Promise<UsageAggregate[]> {
  const { data, error } = await supabase
    .from("usage")
    .select(USAGE_SELECT)
    .eq("workspace_id", workspaceId)
    .eq("period_start", periodStart)
    .order("metric", { ascending: true });

  if (error) throw error;
  return (data ?? []) as UsageAggregate[];
}

export async function listRecentEvents(
  supabase: IDatabaseClient,
  workspaceId: string,
  limit = 50
): Promise<UsageEvent[]> {
  const { data, error } = await supabase
    .from("usage_events")
    .select(USAGE_EVENT_SELECT)
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as UsageEvent[];
}

export async function getPlanLimits(
  supabase: IDatabaseClient,
  planId: string
): Promise<Record<string, number> | null> {
  const { data, error } = await supabase
    .from("plans")
    .select("limits")
    .eq("id", planId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return (data.limits ?? {}) as Record<string, number>;
}
