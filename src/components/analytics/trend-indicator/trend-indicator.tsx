import {
  trendPillBaseClass,
  trendPillNegativeClass,
  trendPillNeutralClass,
  trendPillPositiveClass,
} from "@design-system/patterns/chart";
import { cn } from "@lib/utils";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import type { TrendDirection } from "../_shared/types";

type TrendIndicatorProps = {
  value: number;
  direction?: TrendDirection;
  label?: string;
  className?: string;
};

export function TrendIndicator({ value, direction, label, className }: TrendIndicatorProps) {
  const resolved =
    direction ?? (value > 0 ? "up" : value < 0 ? "down" : ("neutral" as TrendDirection));
  const Icon = resolved === "up" ? TrendingUp : resolved === "down" ? TrendingDown : Minus;
  const tone =
    resolved === "up"
      ? trendPillPositiveClass
      : resolved === "down"
        ? trendPillNegativeClass
        : trendPillNeutralClass;

  return (
    <span className={cn(trendPillBaseClass, tone, className)}>
      <Icon className="size-3 shrink-0 opacity-80" aria-hidden />
      <span>{`${value > 0 ? "+" : ""}${value.toFixed(1)}%`}</span>
      {label ? <span className="text-muted-foreground/80">{label}</span> : null}
    </span>
  );
}
