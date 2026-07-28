"use client";

import { fetchSubscription } from "@modules/billing/utils/billingApi";
import type { Subscription } from "@modules/billing/types";
import { useQuery } from "@tanstack/react-query";

interface UseSubscriptionOptions {
  workspaceId: string;
  initialData?: Subscription | null;
  expectFreshData?: boolean;
  enabled?: boolean;
}

export function useSubscription({
  workspaceId,
  initialData,
  expectFreshData = false,
  enabled = true,
}: UseSubscriptionOptions) {
  const { data } = useQuery({
    queryKey: ["subscription", workspaceId],
    queryFn: () => fetchSubscription(workspaceId),
    initialData: initialData ?? undefined,
    staleTime: expectFreshData ? 0 : 5 * 60 * 1000,
    refetchOnMount: expectFreshData ? "always" : true,
    placeholderData: (previousData) => previousData ?? initialData ?? undefined,
    enabled,
  });

  return (data ?? initialData) ?? null;
}
