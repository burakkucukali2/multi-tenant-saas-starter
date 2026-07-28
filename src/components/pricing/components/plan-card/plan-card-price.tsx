import { cn } from "@lib/utils";

import type { DiscountResult, PriceResult } from "@components/pricing/types";

type PlanCardPriceProps = {
  price: PriceResult;
  discount: DiscountResult;
  className?: string;
};

export function PlanCardPrice({ price, discount, className }: PlanCardPriceProps) {
  const amount = discount.hasDiscount ? discount.discountedAmount : price.displayAmount;
  const amountClassName = discount.hasDiscount ? "text-primary" : "text-foreground";

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-48 flex-col items-center justify-center gap-1 rounded-2xl border border-border/70 bg-gradient-to-br from-card via-card to-muted/70 px-3 py-2.5 text-center shadow-sm ring-1 ring-border/40 dark:from-card dark:via-card dark:to-muted/20 dark:shadow-none",
        className
      )}
    >
      <div className="flex flex-wrap items-baseline justify-center gap-x-1.5 gap-y-1">
        <span
          className={cn("text-3xl font-semibold tracking-tight tabular-nums", amountClassName)}
        >
          {amount}
        </span>
        {price.period && (
          <span className="text-sm font-medium text-muted-foreground">{price.period}</span>
        )}
        {discount.discountLabel ? (
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            {discount.discountLabel}
          </span>
        ) : null}
      </div>
      {discount.hasDiscount ? (
        <p className="text-sm text-muted-foreground line-through tabular-nums">
          {discount.originalAmount}
        </p>
      ) : null}
      {price.yearlyNote ? (
        <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          {price.yearlyNote}
        </p>
      ) : null}
    </div>
  );
}
