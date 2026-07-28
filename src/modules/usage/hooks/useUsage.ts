"use client";

import {
  checkUsageLimitAction,
  getWorkspaceUsageAction,
  trackUsageAction,
} from "@modules/usage/usage.actions";
import type {
  TrackUsageParams,
  UsageAggregate,
  UsageLimitCheck,
  UsagePeriod,
} from "@modules/usage/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type TrackInput = Omit<TrackUsageParams, "workspaceId" | "userId">;

type WorkspaceUsage = { period: UsagePeriod; aggregates: UsageAggregate[] };

interface UseUsageOptions {
  slug: string;
  workspaceId: string;
  initialUsage: WorkspaceUsage;
}

export function useUsage({ slug, workspaceId, initialUsage }: UseUsageOptions) {
  const queryClient = useQueryClient();
  const usageQueryKey = ["usage", workspaceId];

  const { data: usage = initialUsage } = useQuery({
    queryKey: usageQueryKey,
    queryFn: () => getWorkspaceUsageAction(slug),
    initialData: initialUsage,
    staleTime: 30_000,
  });

  const trackMutation = useMutation({
    mutationFn: (input: TrackInput) => trackUsageAction(slug, input),
    onSuccess: tracked => {
      if (!tracked) return;
      queryClient.invalidateQueries({ queryKey: usageQueryKey });
      queryClient.invalidateQueries({ queryKey: ["usage", workspaceId, "limit"] });
    },
  });

  function aggregateFor(metric: string): UsageAggregate | null {
    return usage.aggregates.find(a => a.metric === metric) ?? null;
  }

  return {
    period: usage.period,
    aggregates: usage.aggregates,
    aggregateFor,
    track: (input: TrackInput): Promise<boolean> => trackMutation.mutateAsync(input),
    loading: {
      track: trackMutation.isPending,
    },
    error: {
      track: trackMutation.error?.message ?? null,
    },
  };
}

interface UseUsageLimitOptions {
  slug: string;
  workspaceId: string;
  metric: string;
  initialData?: UsageLimitCheck;
}

export function useUsageLimit({
  slug,
  workspaceId,
  metric,
  initialData,
}: UseUsageLimitOptions) {
  return useQuery({
    queryKey: ["usage", workspaceId, "limit", metric],
    queryFn: () => checkUsageLimitAction(slug, metric),
    initialData,
    enabled: Boolean(metric),
  });
}
