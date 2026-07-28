import {
  formatDiscount,
  getDiscountedDisplay,
} from "@components/features/settings/billing/utils";
import type { AppliedPromo } from "@modules/billing/types";

interface PlanPriceProps {
  isEnterprise: boolean;
  priceDisplay: string | null;
  priceAmount: number | null;
  currency: string;
  locale: string;
  interval: string;
  appliedPromo?: AppliedPromo | null;
}

export function PlanPrice({
  isEnterprise,
  priceDisplay,
  priceAmount,
  currency,
  locale,
  interval,
  appliedPromo,
}: PlanPriceProps) {
  if (isEnterprise) {
    return <p className="text-2xl font-bold tracking-tight">Custom Pricing</p>;
  }

  if (priceDisplay === null) return null;

  const discountedDisplay = getDiscountedDisplay(priceAmount, appliedPromo, currency, locale);
  const hasDiscount = discountedDisplay !== null && discountedDisplay !== priceDisplay;

  if (hasDiscount && appliedPromo) {
    return (
      <div className="flex flex-col gap-0.5">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold tracking-tight text-primary">
            {discountedDisplay}
          </span>
          <span className="text-sm font-normal text-muted-foreground">/{interval}</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-base font-normal text-muted-foreground line-through">
            {priceDisplay}
          </span>
          <span className="text-xs font-medium text-green-600 dark:text-green-400">
            {formatDiscount(appliedPromo, currency, locale)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-baseline gap-1">
      <span className="text-3xl font-bold tracking-tight">{priceDisplay}</span>
      <span className="text-sm font-normal text-muted-foreground">/{interval}</span>
    </div>
  );
}
