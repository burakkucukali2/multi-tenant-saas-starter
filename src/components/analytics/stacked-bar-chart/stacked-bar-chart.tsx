"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@components/ui/chart";
import { cn } from "@lib/utils";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { CHART_LABEL_KEY, seriesChartConfig, seriesToRows } from "../_shared/chart-data";
import {
  analyticsChartShellClass,
  CHART_MARGIN,
  CHART_TOOLTIP_OFFSET,
  chartSegmentLegendClass,
  chartSegmentLegendItemClass,
} from "../_shared/chart-recharts-styles";
import type { ChartDataPoint, ChartSeries } from "../_shared/types";
import { useChartLocale } from "../_shared/use-chart-locale";
import { disableRechartsAnimation } from "../_shared/use-chart-animation";
import { ChartEmptyState } from "../chart-empty-state/chart-empty-state";

type StackedBarChartProps = {
  categories: ChartDataPoint[];
  series: ChartSeries[];
  height?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  ariaLabel?: string;
};

export function StackedBarChart({
  categories,
  series,
  height = 200,
  emptyTitle,
  emptyDescription,
  className,
  ariaLabel,
}: StackedBarChartProps) {
  const locale = useChartLocale();

  if (categories.length === 0 || series.length === 0) {
    if (!emptyTitle) return null;
    return <ChartEmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const rows = seriesToRows(series);
  const config = seriesChartConfig(series);

  return (
    <div className={cn("w-full space-y-3", className)}>
      <ChartContainer
        locale={locale}
        config={config}
        className={analyticsChartShellClass}
        style={{ height }}
        role="img"
        aria-label={ariaLabel}
      >
        <RechartsBarChart data={rows} margin={CHART_MARGIN}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey={CHART_LABEL_KEY} tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis hide />
          <ChartTooltip
            offset={CHART_TOOLTIP_OFFSET}
            animationDuration={150}
            cursor={false}
            content={<ChartTooltipContent />}
          />
          {series.map((item, index) => (
            <Bar
              key={item.id}
              dataKey={item.id}
              stackId="stack"
              fill={`var(--color-${item.id})`}
              radius={index === series.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]}
              maxBarSize={44}
              fillOpacity={0.55 + index * 0.12}
              {...disableRechartsAnimation}
            />
          ))}
        </RechartsBarChart>
      </ChartContainer>
      <ul className={chartSegmentLegendClass}>
        {series.map((item, index) => (
          <li key={item.id} className={chartSegmentLegendItemClass}>
            <span
              className="size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: `var(--chart-${((item.colorIndex ?? index) % 5) + 1})` }}
            />
            <span>{item.label ?? item.id}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
