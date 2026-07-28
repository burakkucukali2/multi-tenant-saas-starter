"use client";

import { memo, type ReactNode } from "react";

import { PricingToggle } from "@components/landing/pricing/pricing-toggle";
import { PlanCard } from "@components/pricing/components/plan-card/plan-card";
import type { PlanCardViewModel } from "@components/pricing/types";

type PlanGridViewProps = {
  billingInterval: "month" | "year";
  setBillingInterval: (value: "month" | "year") => void;
  yearlyDiscountPercentage: number | null;
  hasYearlyDiscount: boolean;
  pricingToggleIdPrefix?: string;
  cards?: PlanCardViewModel[];
  children?: ReactNode;
};

export const PlanGridView = memo(function PlanGridView({
  cards,
  children,
  billingInterval,
  setBillingInterval,
  yearlyDiscountPercentage,
  hasYearlyDiscount,
  pricingToggleIdPrefix,
}: PlanGridViewProps) {
  const hasCards = (cards?.length ?? 0) > 0;
  const hasChildren = children != null;

  if (!hasCards && !hasChildren) return null;

  return (
    <div className="space-y-5">
      {hasYearlyDiscount && (
        <div className="flex justify-center">
          <PricingToggle
            value={billingInterval}
            onChange={setBillingInterval}
            discountPercentage={yearlyDiscountPercentage}
            idPrefix={pricingToggleIdPrefix}
          />
        </div>
      )}

      <div className="grid w-full items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
        {children ??
          cards?.map((model) => <PlanCard key={model.id} model={model} />)}
      </div>
    </div>
  );
});
