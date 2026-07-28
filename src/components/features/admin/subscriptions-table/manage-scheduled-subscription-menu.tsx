"use client";

import { Button } from "@components/ui/button";
import { useTranslations } from "next-intl";

import { cn } from "@lib/utils";

type ManageStep = "menu" | "reactivate" | "cancelImmediate";

interface ManageScheduledSubscriptionMenuProps {
  onSelectStep: (step: Exclude<ManageStep, "menu">) => void;
}

export function ManageScheduledSubscriptionMenu({
  onSelectStep,
}: ManageScheduledSubscriptionMenuProps) {
  const t = useTranslations("admin.billing.manageDialog");

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "rounded-lg border bg-card p-4",
          "flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
        )}
      >
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium">{t("reactivateHeading")}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t("reactivateExplanation")}
          </p>
        </div>
        <Button size="sm" className="shrink-0" onClick={() => onSelectStep("reactivate")}>
          {t("reactivateOpen")}
        </Button>
      </div>

      <div
        className={cn(
          "rounded-lg border border-destructive/30 bg-destructive/5 p-4",
          "flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
        )}
      >
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium text-destructive">{t("cancelImmediateHeading")}</p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t("cancelImmediateExplanation")}
          </p>
        </div>
        <Button
          size="sm"
          variant="destructive"
          className="shrink-0"
          onClick={() => onSelectStep("cancelImmediate")}
        >
          {t("cancelImmediateOpen")}
        </Button>
      </div>
    </div>
  );
}
