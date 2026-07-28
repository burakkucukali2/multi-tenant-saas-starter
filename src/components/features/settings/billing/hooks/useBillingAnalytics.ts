"use client";

import { useEffect, useRef } from "react";

import { trackEvent } from "@lib/analytics";
import type { Plan, Subscription } from "@modules/billing/types";

interface UseBillingAnalyticsOptions {
  workspaceId: string;
  plans: Plan[];
  hasActiveSubscription: boolean;
  checkoutSuccess: boolean;
  activeSubscription: Subscription | null;
}

export function useBillingAnalytics({
  workspaceId,
  plans,
  hasActiveSubscription,
  checkoutSuccess,
  activeSubscription,
}: UseBillingAnalyticsOptions) {
  const pageViewedRef = useRef(false);
  const plansTrackedRef = useRef<Set<string>>(new Set());
  const checkoutTrackedRef = useRef(false);

  useEffect(() => {
    if (pageViewedRef.current) return;
    pageViewedRef.current = true;
    trackEvent("billing_page_viewed", { workspaceId, hasActiveSubscription });
  }, [workspaceId, hasActiveSubscription]);

  useEffect(() => {
    plans.forEach(plan => {
      if (plansTrackedRef.current.has(plan.id)) return;
      plansTrackedRef.current.add(plan.id);
      trackEvent("plan_viewed", { planId: plan.id, planName: plan.name });
    });
  }, [plans]);

  useEffect(() => {
    if (checkoutSuccess && activeSubscription && !checkoutTrackedRef.current) {
      checkoutTrackedRef.current = true;
      trackEvent("checkout_completed", {
        workspaceId,
        planId: activeSubscription.plan_id,
      });
    }
  }, [checkoutSuccess, activeSubscription, workspaceId]);
}
