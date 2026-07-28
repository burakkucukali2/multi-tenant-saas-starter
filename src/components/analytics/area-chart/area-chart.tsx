"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@components/ui/chart";
import { cn } from "@lib/utils";
import { Area, AreaChart as RechartsAreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  CHART_LABEL_KEY,
  pointsToRows,
  seriesChartConfig,
  seriesToRows,
  singleSeriesChartConfig,
} from "../_shared/chart-data";
import {
  analyticsAreaChartClass,
  CHART_MARGIN,
  CHART_TOOLTIP_OFFSET,
} from "../_shared/chart-recharts-styles";
import type { ChartDataPoint, ChartSeries } from "../_shared/types";
import { useChartLocale } from "../_shared/use-chart-locale";
import { disableRechartsAnimation } from "../_shared/use-chart-animation";
import { ChartEmptyState } from "../chart-empty-state/chart-empty-state";

type AreaChartProps = {
  data?: ChartDataPoint[];
  series?: ChartSeries[];
  height?: number;
  colorIndex?: number;
  showGrid?: boolean;
  showAxis?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  ariaLabel?: string;
};

export function AreaChart({
  data,
  series,
  height = 240,
  colorIndex = 0,
  showGrid = false,
  showAxis = false,
  emptyTitle,
  emptyDescription,
  className,
  ariaLabel,
}: AreaChartProps) {
  const locale = useChartLocale();
  const resolvedSeries = series ?? (data ? [{ id: "value", data, colorIndex }] : []);

  if (resolvedSeries.length === 0 || resolvedSeries.every((item) => item.data.length === 0)) {
    if (!emptyTitle) return null;
    return <ChartEmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const isMulti = resolvedSeries.length > 1;
  const rows = isMulti ? seriesToRows(resolvedSeries) : pointsToRows(resolvedSeries[0]?.data ?? []);
  const config: ChartConfig = isMulti
    ? seriesChartConfig(resolvedSeries)
    : singleSeriesChartConfig(colorIndex);

  return (
    <ChartContainer
      locale={locale}
      config={config}
      className={cn(analyticsAreaChartClass, className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel}
    >
      <RechartsAreaChart data={rows} margin={CHART_MARGIN}>
        <defs>
          {(isMulti ? resolvedSeries : [{ id: "value" }]).map((item) => (
            <linearGradient key={item.id} id={`fill-${item.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={`var(--color-${item.id})`} stopOpacity={0.28} />
              <stop offset="100%" stopColor={`var(--color-${item.id})`} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        {showGrid ? <CartesianGrid vertical={false} strokeDasharray="3 3" /> : null}
        {showAxis ? (
          <XAxis dataKey={CHART_LABEL_KEY} tickLine={false} axisLine={false} tickMargin={8} />
        ) : (
          <XAxis dataKey={CHART_LABEL_KEY} hide />
        )}
        {showAxis ? <YAxis tickLine={false} axisLine={false} width={36} /> : <YAxis hide />}
        <ChartTooltip
          offset={CHART_TOOLTIP_OFFSET}
          animationDuration={150}
          cursor={false}
          content={<ChartTooltipContent indicator="line" />}
        />
        {isMulti ? (
          resolvedSeries.map((item) => (
            <Area
              key={item.id}
              type="monotone"
              dataKey={item.id}
              stroke={`var(--color-${item.id})`}
              fill={`url(#fill-${item.id})`}
              strokeWidth={2}
              dot={false}
              {...disableRechartsAnimation}
            />
          ))
        ) : (
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--color-value)"
            fill="url(#fill-value)"
            strokeWidth={2}
            dot={false}
            {...disableRechartsAnimation}
          />
        )}
      </RechartsAreaChart>
    </ChartContainer>
  );
}
