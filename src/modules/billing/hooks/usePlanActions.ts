"use client";

import { useState } from "react";

import { isAppError } from "@lib/app-error/utils";
import { toast } from "@lib/toast";
import type { ProrationPreview } from "@modules/billing/billing-plan-change.service";
import {
  cancelSubscriptionAction,
  downgradeSubscriptionAction,
  getInvoicePaymentUrlAction,
  previewUpgradeProrationAction,
  resumeSubscriptionAction,
  upgradeSubscriptionAction,
} from "@modules/billing/billing.actions";
import { DOWNGRADE_ALREADY_SCHEDULED_CODE } from "@modules/billing/billing-errors";
import { classifyPlanChange } from "@modules/billing/plan-change-direction";
import type { Plan, Subscription } from "@modules/billing/types";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

interface UsePlanActionsOptions {
  workspaceId: string;
  workspaceSlug: string;
  activeSubscription: Subscription | null;
  plans: Plan[];
  billingInterval: "month" | "year";
}

export interface PendingPlanChange {
  targetPlan: Plan;
  isUpgrade: boolean;
}

export function usePlanActions({
  workspaceId,
  workspaceSlug,
  activeSubscription,
  plans,
  billingInterval,
}: UsePlanActionsOptions) {
  const queryClient = useQueryClient();
  const t = useTranslations("settings.billing");
  const [pendingChange, setPendingChange] = useState<PendingPlanChange | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [prorationPreview, setProrationPreview] = useState<ProrationPreview | null>(null);
  const [prorationLoading, setProrationLoading] = useState(false);

  const currentPlan = plans.find(p => p.id === activeSubscription?.plan_id) ?? null;

  function isUpgrade(plan: Plan): boolean {
    if (!activeSubscription || !currentPlan) return false;
    return (
      classifyPlanChange({
        currentPlanId: activeSubscription.plan_id,
        currentPlanPrice: currentPlan.price_amount,
        currentInterval: activeSubscription.billing_interval ?? "month",
        targetPlanId: plan.id,
        targetPlanPrice: plan.price_amount,
        targetInterval: billingInterval,
      }) === "upgrade"
    );
  }

  function isDowngrade(plan: Plan): boolean {
    if (!activeSubscription || !currentPlan) return false;
    return (
      classifyPlanChange({
        currentPlanId: activeSubscription.plan_id,
        currentPlanPrice: currentPlan.price_amount,
        currentInterval: activeSubscription.billing_interval ?? "month",
        targetPlanId: plan.id,
        targetPlanPrice: plan.price_amount,
        targetInterval: billingInterval,
      }) === "downgrade"
    );
  }

  const cacheKey = ["subscription", workspaceId] as const;

  function applySubscriptionCache(subscription: Subscription | null): void {
    queryClient.setQueryData<Subscription | null>(cacheKey, subscription);
  }

  function requestPlanChange(planId: string): void {
    if (!activeSubscription) return;
    const targetPlan = plans.find(p => p.id === planId);
    if (!targetPlan) return;
    const upgrade = isUpgrade(targetPlan);
    if (!upgrade && activeSubscription.scheduled_plan_id) {
      toast.error(t("downgradeAlreadyScheduled"), { id: "plan-change" });
      return;
    }
    setProrationPreview(null);
    setPendingChange({ targetPlan, isUpgrade: upgrade });
    if (upgrade) {
      setProrationLoading(true);
      previewUpgradeProrationAction(workspaceSlug, planId, billingInterval)
        .then(setProrationPreview)
        .catch(() => setProrationPreview(null))
        .finally(() => setProrationLoading(false));
    }
  }

  async function confirmPlanChange(paymentMethodId?: string): Promise<void> {
    if (!pendingChange || !activeSubscription) return;

    const { targetPlan, isUpgrade: isUp } = pendingChange;

    try {
      if (isUp) {
        const { pendingInvoiceId, paid } = await upgradeSubscriptionAction(
          workspaceSlug,
          targetPlan.id,
          billingInterval,
          paymentMethodId
        );
        if (paid) {
          setPendingChange(null);
          toast.success(t("upgradeSuccess", { plan: targetPlan.name }), { id: "plan-change" });
          await queryClient.invalidateQueries({ queryKey: cacheKey });
          return;
        }
        toast.error(t("paymentFailed"), { id: "plan-change" });
        await queryClient.invalidateQueries({ queryKey: cacheKey });
        const { url } = await getInvoicePaymentUrlAction(workspaceSlug, pendingInvoiceId);
        window.location.href = url;
        return;
      } else {
        const { subscription } = await downgradeSubscriptionAction(
          workspaceSlug,
          targetPlan.id,
          billingInterval
        );
        applySubscriptionCache(subscription);
      }
      setPendingChange(null);
    } catch (err) {
      if (isAppError(err) && err.message === DOWNGRADE_ALREADY_SCHEDULED_CODE) {
        toast.error(t("downgradeAlreadyScheduled"), { id: "plan-change" });
      } else {
        toast.error(t("actionFailed"), { id: "plan-change" });
      }
    }
  }

  function dismissPendingChange(): void {
    setPendingChange(null);
    setProrationPreview(null);
  }

  async function handleCancel(): Promise<void> {
    setCancelLoading(true);
    try {
      const { subscription } = await cancelSubscriptionAction(workspaceSlug);
      applySubscriptionCache(subscription);
    } catch {
      toast.error(t("actionFailed"), { id: "cancel" });
    } finally {
      setCancelLoading(false);
    }
  }

  async function handleResume(): Promise<void> {
    setResumeLoading(true);
    try {
      const { subscription } = await resumeSubscriptionAction(workspaceSlug);
      applySubscriptionCache(subscription);
      toast.success(t("resumeSuccess"), { id: "resume" });
    } catch {
      toast.error(t("actionFailed"), { id: "resume" });
    } finally {
      setResumeLoading(false);
    }
  }

  return {
    pendingChange,
    cancelLoading,
    resumeLoading,
    prorationPreview,
    prorationLoading,
    isUpgrade,
    isDowngrade,
    requestPlanChange,
    confirmPlanChange,
    dismissPendingChange,
    handleCancel,
    handleResume,
  };
}
