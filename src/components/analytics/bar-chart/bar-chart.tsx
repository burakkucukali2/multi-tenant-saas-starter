"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@components/ui/chart";
import { cn } from "@lib/utils";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { CHART_LABEL_KEY, pointsToRows, singleSeriesChartConfig } from "../_shared/chart-data";
import { useChartLocale } from "../_shared/use-chart-locale";
import {
  analyticsChartShellClass,
  CHART_MARGIN,
  CHART_TOOLTIP_OFFSET,
} from "../_shared/chart-recharts-styles";
import type { ChartDataPoint } from "../_shared/types";
import { disableRechartsAnimation } from "../_shared/use-chart-animation";
import { ChartEmptyState } from "../chart-empty-state/chart-empty-state";

type BarChartProps = {
  data: ChartDataPoint[];
  height?: number;
  colorIndex?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  ariaLabel?: string;
};

export function BarChart({
  data,
  height = 200,
  colorIndex = 0,
  emptyTitle,
  emptyDescription,
  className,
  ariaLabel,
}: BarChartProps) {
  const locale = useChartLocale();

  if (data.length === 0) {
    if (!emptyTitle) return null;
    return <ChartEmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const config = singleSeriesChartConfig(colorIndex);
  const rows = pointsToRows(data);

  return (
    <ChartContainer
      locale={locale}
      config={config}
      className={cn(analyticsChartShellClass, className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel}
    >
      <RechartsBarChart data={rows} margin={CHART_MARGIN}>
        <defs>
          <linearGradient id="bar-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-value)" stopOpacity={0.9} />
            <stop offset="100%" stopColor="var(--color-value)" stopOpacity={0.45} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey={CHART_LABEL_KEY} tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis hide />
        <ChartTooltip
          offset={CHART_TOOLTIP_OFFSET}
          animationDuration={150}
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Bar
          dataKey="value"
          fill="url(#bar-fill)"
          radius={[6, 6, 0, 0]}
          maxBarSize={40}
          {...disableRechartsAnimation}
        />
      </RechartsBarChart>
    </ChartContainer>
  );
}
