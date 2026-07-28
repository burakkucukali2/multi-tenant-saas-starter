"use client";

import { cn } from "@lib/utils";
import type { ProrationPreview } from "@modules/billing/billing-plan-change.service";
import type { Plan } from "@modules/billing/types";
import { ArrowRightIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { PlanChangeEffectPanel } from "./plan-change-effect-panel";
import { formatPrice } from "./plan-change-utils";

interface PlanChangeDialogBodyProps {
  currentPlan: Plan | null;
  targetPlan: Plan;
  isUpgrade: boolean;
  billingInterval: "month" | "year";
  yearlyDiscountPercentage: number | null;
  periodEnd: string | null;
  currentPrice: number | null;
  targetPrice: number | null;
  priceDiff: number | null;
  prorationPreview?: ProrationPreview | null;
  prorationLoading?: boolean;
}

export function PlanChangeDialogBody({
  currentPlan,
  targetPlan,
  isUpgrade,
  billingInterval,
  periodEnd,
  currentPrice,
  targetPrice,
  prorationPreview,
  prorationLoading,
}: PlanChangeDialogBodyProps) {
  const t = useTranslations("settings.billing.planChangeDialog");
  const locale = useLocale();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {t("from")}
          </p>
          <p className="truncate font-semibold">{currentPlan?.name ?? t("noPlan")}</p>
          {currentPlan && (
            <p className="text-sm text-muted-foreground">
              {formatPrice(currentPrice, currentPlan.currency, billingInterval, t("freePrice"), locale)}
            </p>
          )}
        </div>
        <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground" />
        <div
          className={cn(
            "min-w-0 flex-1 rounded-lg p-2 text-right",
            isUpgrade ? "bg-primary/8" : "bg-muted/50"
          )}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {t("to")}
          </p>
          <p className="truncate font-semibold">{targetPlan.name}</p>
          <p className="text-sm text-muted-foreground">
            {formatPrice(targetPrice, targetPlan.currency, billingInterval, t("freePrice"), locale)}
          </p>
        </div>
      </div>
      <PlanChangeEffectPanel
        isUpgrade={isUpgrade}
        periodEnd={periodEnd}
        prorationPreview={prorationPreview}
        prorationLoading={prorationLoading}
      />
    </div>
  );
}
