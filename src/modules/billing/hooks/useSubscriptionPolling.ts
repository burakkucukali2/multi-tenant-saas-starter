"use client";

import { POLL_INTERVAL_MS, POLL_TIMEOUT_MS } from "@modules/billing/utils/billingPolling";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

interface UseSubscriptionPollingOptions {
  enabled: boolean;
  workspaceId: string;
  isSettled: boolean;
}

export function useSubscriptionPolling({
  enabled,
  workspaceId,
  isSettled,
}: UseSubscriptionPollingOptions) {
  const [timedOut, setTimedOut] = useState(false);
  const queryClient = useQueryClient();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearRefs() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }

  useEffect(() => {
    if (!enabled || isSettled || timedOut) return;

    intervalRef.current = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ["subscription", workspaceId] });
    }, POLL_INTERVAL_MS);

    timeoutRef.current = setTimeout(() => {
      clearRefs();
      setTimedOut(true);
    }, POLL_TIMEOUT_MS);

    return clearRefs;
  }, [enabled, isSettled, timedOut, queryClient, workspaceId]);

  useEffect(() => {
    if (isSettled) clearRefs();
  }, [isSettled]);

  return { pollingTimedOut: timedOut };
}
