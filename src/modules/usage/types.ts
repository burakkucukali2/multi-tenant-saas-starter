export type UsageEvent = {
  id: string;
  workspace_id: string;
  user_id: string | null;
  event_type: string;
  event_id: string;
  metric: string;
  value: number;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type UsageAggregate = {
  id: string;
  workspace_id: string;
  subscription_id: string | null;
  metric: string;
  quantity: number;
  recorded_at: string;
  period_start: string;
  period_end: string;
};

export type TrackUsageParams = {
  workspaceId: string;
  userId?: string | null;
  eventType: string;
  metric: string;
  value: number;
  eventId: string;
  metadata?: Record<string, unknown>;
};

export type UsagePeriod = {
  periodStart: string;
  periodEnd: string;
  subscriptionId: string | null;
};

export type UsageLimitCheck = {
  metric: string;
  current: number;
  limit: number | null;
  remaining: number | null;
  exceeded: boolean;
  periodStart: string;
  periodEnd: string;
};
