"use client";

import { PlanChangeConfirmDialog } from "@components/features/settings/billing/components/plan-change-confirm-dialog";
import type { ProrationPreview } from "@modules/billing/billing-plan-change.service";
import type { PendingPlanChange } from "@modules/billing/hooks/usePlanActions";
import type { Plan, Subscription } from "@modules/billing/types";

interface BillingPlanChangeHostProps {
  pendingChange: PendingPlanChange;
  activeSubscription: Subscription;
  currentPlan: Plan | null;
  billingInterval: "month" | "year";
  yearlyDiscountPercentage: number | null;
  workspaceSlug: string;
  prorationPreview: ProrationPreview | null;
  prorationLoading: boolean;
  onDismiss: () => void;
  onConfirm: (paymentMethodId?: string) => Promise<void>;
}

export function BillingPlanChangeHost({
  pendingChange,
  activeSubscription,
  currentPlan,
  billingInterval,
  yearlyDiscountPercentage,
  workspaceSlug,
  prorationPreview,
  prorationLoading,
  onDismiss,
  onConfirm,
}: BillingPlanChangeHostProps) {
  return (
    <PlanChangeConfirmDialog
      open
      onOpenChange={(open) => {
        if (!open) onDismiss();
      }}
      currentPlan={currentPlan}
      targetPlan={pendingChange.targetPlan}
      isUpgrade={pendingChange.isUpgrade}
      billingInterval={billingInterval}
      yearlyDiscountPercentage={yearlyDiscountPercentage}
      periodEnd={activeSubscription.current_period_end}
      prorationPreview={prorationPreview}
      prorationLoading={prorationLoading}
      workspaceSlug={workspaceSlug}
      onConfirm={onConfirm}
    />
  );
}
