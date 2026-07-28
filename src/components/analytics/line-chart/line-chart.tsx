"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@components/ui/chart";
import { cn } from "@lib/utils";
import { CartesianGrid, Line, LineChart as RechartsLineChart, XAxis, YAxis } from "recharts";

import {
  CHART_LABEL_KEY,
  pointsToRows,
  seriesChartConfig,
  seriesToRows,
  singleSeriesChartConfig,
} from "../_shared/chart-data";
import {
  analyticsLineChartClass,
  CHART_MARGIN,
  CHART_TOOLTIP_OFFSET,
} from "../_shared/chart-recharts-styles";
import type { ChartDataPoint, ChartSeries } from "../_shared/types";
import { useChartLocale } from "../_shared/use-chart-locale";
import { disableRechartsAnimation } from "../_shared/use-chart-animation";
import { ChartEmptyState } from "../chart-empty-state/chart-empty-state";
import { SparklineChart } from "../sparkline-chart/sparkline-chart";

type LineChartProps = {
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

export function LineChart({
  data,
  series,
  height = 200,
  colorIndex = 0,
  showGrid = true,
  showAxis = true,
  emptyTitle,
  emptyDescription,
  className,
  ariaLabel,
}: LineChartProps) {
  const locale = useChartLocale();
  const resolvedSeries = series ?? (data ? [{ id: "value", data, colorIndex }] : []);

  if (resolvedSeries.length === 0 || resolvedSeries.every((item) => item.data.length === 0)) {
    if (!emptyTitle) return null;
    return <ChartEmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const isSparkline = !showGrid && !showAxis && height <= 64;
  if (isSparkline && resolvedSeries[0]) {
    return (
      <SparklineChart
        data={resolvedSeries[0].data}
        height={height}
        colorIndex={resolvedSeries[0].colorIndex ?? colorIndex}
        className={className}
      />
    );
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
      className={cn(analyticsLineChartClass, className)}
      style={{ height }}
      role="img"
      aria-label={ariaLabel}
    >
      <RechartsLineChart data={rows} margin={CHART_MARGIN}>
        {showGrid ? <CartesianGrid vertical={false} strokeDasharray="3 3" /> : null}
        {showAxis ? (
          <XAxis
            dataKey={CHART_LABEL_KEY}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={24}
          />
        ) : (
          <XAxis dataKey={CHART_LABEL_KEY} hide />
        )}
        {showAxis ? (
          <YAxis tickLine={false} axisLine={false} width={36} tickMargin={4} />
        ) : (
          <YAxis hide domain={["dataMin", "dataMax"]} />
        )}
        <ChartTooltip
          offset={CHART_TOOLTIP_OFFSET}
          animationDuration={150}
          cursor={false}
          content={<ChartTooltipContent indicator="line" />}
        />
        {isMulti ? (
          resolvedSeries.map((item) => (
            <Line
              key={item.id}
              type="monotone"
              dataKey={item.id}
              stroke={`var(--color-${item.id})`}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              {...disableRechartsAnimation}
            />
          ))
        ) : (
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--color-value)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
            {...disableRechartsAnimation}
          />
        )}
      </RechartsLineChart>
    </ChartContainer>
  );
}
