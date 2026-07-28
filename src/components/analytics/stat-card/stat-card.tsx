import { kpiCardClass, kpiLabelClass, kpiValueClass } from "@design-system/patterns/analytics";
import { Skeleton } from "@components/ui/skeleton";
import { cn } from "@lib/utils";

import { TrendIndicator } from "../trend-indicator/trend-indicator";
import type { TrendDirection } from "../_shared/types";

type StatCardProps = {
  label: string;
  value: string;
  trend?: number;
  trendDirection?: TrendDirection;
  trendLabel?: string;
  footer?: React.ReactNode;
  loading?: boolean;
  className?: string;
};

export function StatCard({
  label,
  value,
  trend,
  trendDirection,
  trendLabel,
  footer,
  loading,
  className,
}: StatCardProps) {
  if (loading) {
    return (
      <div className={cn(kpiCardClass, className)}>
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-8 w-20" />
        <Skeleton className="mt-2 h-3 w-16" />
      </div>
    );
  }

  return (
    <div className={cn(kpiCardClass, className)}>
      <p className={kpiLabelClass}>{label}</p>
      <p className={kpiValueClass}>{value}</p>
      {typeof trend === "number" ? (
        <div className="mt-2">
          <TrendIndicator value={trend} direction={trendDirection} label={trendLabel} />
        </div>
      ) : null}
      {footer ? <div className="mt-4">{footer}</div> : null}
    </div>
  );
}
