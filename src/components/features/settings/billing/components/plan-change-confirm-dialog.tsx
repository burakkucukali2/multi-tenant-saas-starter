"use client";

import { useState } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";
import type { ProrationPreview } from "@modules/billing/billing-plan-change.service";
import { useUpgradePaymentMethodSelection } from "@modules/billing/hooks/useUpgradePaymentMethodSelection";
import type { Plan } from "@modules/billing/types";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { PlanChangeDialogBody } from "./plan-change-dialog-body";
import { resolveDisplayPrice } from "./plan-change-utils";
import { UpgradePaymentMethodPicker } from "./upgrade-payment-method-picker";

interface PlanChangeConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: Plan | null;
  targetPlan: Plan;
  isUpgrade: boolean;
  billingInterval: "month" | "year";
  yearlyDiscountPercentage: number | null;
  periodEnd: string | null;
  prorationPreview: ProrationPreview | null;
  prorationLoading: boolean;
  workspaceSlug: string;
  onConfirm: (paymentMethodId?: string) => Promise<void>;
}

export function PlanChangeConfirmDialog({
  open,
  onOpenChange,
  currentPlan,
  targetPlan,
  isUpgrade,
  billingInterval,
  yearlyDiscountPercentage,
  periodEnd,
  prorationPreview,
  prorationLoading,
  workspaceSlug,
  onConfirm,
}: PlanChangeConfirmDialogProps) {
  const t = useTranslations("settings.billing.planChangeDialog");
  const [isPending, setIsPending] = useState(false);
  const {
    paymentMethods,
    showAllMethods,
    selectedPaymentMethodId,
    setSelectedPaymentMethodId,
    toggleShowAllMethods,
  } = useUpgradePaymentMethodSelection(workspaceSlug, open && isUpgrade);

  function handleOpenChange(val: boolean) {
    if (!isPending) onOpenChange(val);
  }

  async function handleConfirm() {
    setIsPending(true);
    try {
      await onConfirm(selectedPaymentMethodId ?? undefined);
    } finally {
      setIsPending(false);
    }
  }

  const currentPrice = currentPlan
    ? resolveDisplayPrice(currentPlan, billingInterval, yearlyDiscountPercentage)
    : null;
  const targetPrice = resolveDisplayPrice(targetPlan, billingInterval, yearlyDiscountPercentage);
  const priceDiff =
    currentPrice !== null && targetPrice !== null ? targetPrice - currentPrice : null;

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={isUpgrade ? t("upgradeTitle") : t("downgradeTitle")}
      size="md"
      cancelLabel={t("cancel")}
      showCancelButton={!isPending}
      actions={
        <Button
          variant={isUpgrade ? "default" : "outline"}
          onClick={handleConfirm}
          disabled={isPending || prorationLoading}
          className="min-w-30"
        >
          {isPending ? (
            <>
              <LoaderCircleIcon className="animate-spin" />
              <span>{t("confirming")}</span>
            </>
          ) : isUpgrade ? (
            t("confirmUpgrade")
          ) : (
            t("confirmDowngrade")
          )}
        </Button>
      }
    >
      <div className="space-y-5">
        <PlanChangeDialogBody
          currentPlan={currentPlan}
          targetPlan={targetPlan}
          isUpgrade={isUpgrade}
          billingInterval={billingInterval}
          yearlyDiscountPercentage={yearlyDiscountPercentage}
          periodEnd={periodEnd}
          currentPrice={currentPrice}
          targetPrice={targetPrice}
          priceDiff={priceDiff}
          prorationPreview={prorationPreview}
          prorationLoading={prorationLoading}
        />
        {isUpgrade && (
          <UpgradePaymentMethodPicker
            paymentMethods={paymentMethods}
            selectedPaymentMethodId={selectedPaymentMethodId}
            showAllMethods={showAllMethods}
            onSelect={setSelectedPaymentMethodId}
            onToggleShowAll={toggleShowAllMethods}
          />
        )}
      </div>
    </CommonDialog>
  );
}
