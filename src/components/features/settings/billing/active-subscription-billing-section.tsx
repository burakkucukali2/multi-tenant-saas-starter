"use client";

import type { Plan, Subscription } from "@modules/billing/types";

import { SubscriptionInfoPanel } from "./components/subscription-info-panel";

interface ActiveSubscriptionBillingSectionProps {
  subscription: Subscription;
  currentPlan: Plan | null;
  scheduledPlan: Plan | null;
  canManage: boolean;
  cancelLoading: boolean;
  resumeLoading: boolean;
  onCancel: () => Promise<void>;
  onResume: () => Promise<void>;
}

export function ActiveSubscriptionBillingSection({
  subscription,
  currentPlan,
  scheduledPlan,
  canManage,
  cancelLoading,
  resumeLoading,
  onCancel,
  onResume,
}: ActiveSubscriptionBillingSectionProps) {
  return (
    <SubscriptionInfoPanel
      subscription={subscription}
      currentPlan={currentPlan}
      scheduledPlan={scheduledPlan}
      onCancel={onCancel}
      onResume={onResume}
      canManage={canManage}
      cancelLoading={cancelLoading}
      resumeLoading={resumeLoading}
    />
  );
}
