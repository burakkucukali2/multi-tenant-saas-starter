import { kpiCardAccentClass, kpiCardClass, kpiLabelClass, kpiValueClass } from "@design-system/patterns/analytics";
import { Skeleton } from "@components/ui/skeleton";
import { cn } from "@lib/utils";

import { formatMetricValue } from "../_shared/format-metric";
import type { ChartDataPoint, MetricFormat, TrendDirection } from "../_shared/types";
import { SparklineChart } from "../sparkline-chart/sparkline-chart";
import { TrendIndicator } from "../trend-indicator/trend-indicator";

type MetricCardProps = {
  label: string;
  value: number;
  format?: MetricFormat;
  trend?: number;
  trendDirection?: TrendDirection;
  trendLabel?: string;
  caption?: string;
  sparkline?: ChartDataPoint[];
  sparklineChartId?: string;
  locale?: string;
  loading?: boolean;
  className?: string;
};

export function MetricCard({
  label,
  value,
  format = "number",
  trend,
  trendDirection,
  trendLabel,
  caption,
  sparkline,
  sparklineChartId,
  locale,
  loading,
  className,
}: MetricCardProps) {
  if (loading) {
    return (
      <div className={cn(kpiCardClass, className)}>
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-8 w-20" />
        <Skeleton className="mt-4 h-14 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className={cn(kpiCardClass, "flex flex-col", className)}>
      <span className={kpiCardAccentClass} aria-hidden />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={kpiLabelClass}>{label}</p>
          <p className={kpiValueClass}>{formatMetricValue(value, format, locale)}</p>
          {typeof trend === "number" ? (
            <div className="mt-2.5">
              <TrendIndicator value={trend} direction={trendDirection} label={trendLabel} />
            </div>
          ) : caption ? (
            <p className="mt-2 text-xs text-muted-foreground">{caption}</p>
          ) : null}
        </div>
      </div>
      {sparkline && sparkline.length > 0 ? (
        <SparklineChart data={sparkline} colorIndex={0} chartId={sparklineChartId} />
      ) : null}
    </div>
  );
}
