"use client";

import type { ProrationPreview } from "@modules/billing/billing-plan-change.service";
import { CalendarClockIcon, LoaderCircleIcon, ReceiptTextIcon, ZapIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { formatAmount, formatDate } from "./plan-change-utils";

interface PlanChangeEffectPanelProps {
  isUpgrade: boolean;
  periodEnd: string | null;
  prorationPreview?: ProrationPreview | null;
  prorationLoading?: boolean;
}

export function PlanChangeEffectPanel({
  isUpgrade,
  periodEnd,
  prorationPreview,
  prorationLoading,
}: PlanChangeEffectPanelProps) {
  const t = useTranslations("settings.billing.planChangeDialog");
  const locale = useLocale();

  return (
    <div className="rounded-xl border border-border bg-muted/20 p-4">
      {isUpgrade ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <ZapIcon className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-medium">{t("upgradeEffectTitle")}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t("upgradeEffectDescription")}
              </p>
            </div>
          </div>
          <div className="border-t border-border pt-4">
            <div className="flex items-start gap-3">
              <ReceiptTextIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-sm font-medium">{t("prorationTitle")}</p>
                {prorationLoading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <LoaderCircleIcon className="size-3.5 shrink-0 animate-spin" />
                    <span>{t("prorationLoading")}</span>
                  </div>
                ) : prorationPreview ? (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t("prorationAmountDue", {
                      amount: formatAmount(prorationPreview.amountDue, prorationPreview.currency, locale),
                    })}
                  </p>
                ) : (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t("prorationDescription")}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <CalendarClockIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-medium">{t("downgradeEffectTitle")}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {periodEnd
                ? t("downgradeEffectDescription", { date: formatDate(periodEnd) })
                : t("downgradeEffectDescriptionNoDate")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
