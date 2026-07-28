"use client";

import { memo, useCallback } from "react";

import { useTranslations } from "next-intl";

import { cn } from "@lib/utils";

interface PricingToggleProps {
  value: "month" | "year";
  onChange: (v: "month" | "year") => void;
  discountPercentage?: number | null;
  idPrefix?: string;
}

export const PricingToggle = memo(function PricingToggle({
  value,
  onChange,
  discountPercentage,
  idPrefix = "pricing-toggle",
}: PricingToggleProps) {
  const t = useTranslations("pricing");
  const hasDiscount = typeof discountPercentage === "number" && discountPercentage > 0;
  const monthlyLabelId = `${idPrefix}-monthly-label`;
  const yearlyLabelId = `${idPrefix}-yearly-label`;

  const handleToggle = useCallback(() => {
    onChange(value === "month" ? "year" : "month");
  }, [onChange, value]);

  return (
    <div className="inline-flex items-center gap-3">
      <span
        id={monthlyLabelId}
        className={cn(
          "text-sm font-medium transition-colors",
          value === "month" ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {t("monthly")}
      </span>

      <button
        role="switch"
        aria-checked={value === "year"}
        aria-label={t("toggleBilling")}
        aria-labelledby={`${monthlyLabelId} ${yearlyLabelId}`}
        onClick={handleToggle}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent",
          "transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          value === "year" ? "bg-foreground" : "bg-muted"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block size-5 rounded-full bg-background shadow-sm ring-0",
            "transition-transform duration-200 ease-in-out",
            value === "year" ? "translate-x-5" : "translate-x-0"
          )}
        />
      </button>

      <span
        id={yearlyLabelId}
        className={cn(
          "flex items-center gap-1.5 text-sm font-medium transition-colors",
          value === "year" ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {t("yearly")}
        {hasDiscount && (
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[11px] font-semibold transition-all duration-200",
              value === "year"
                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                : "bg-muted text-muted-foreground"
            )}
          >
            {t("savePercent", { pct: discountPercentage })}
          </span>
        )}
      </span>
    </div>
  );
});
