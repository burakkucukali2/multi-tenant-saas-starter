"use client";

import { ChartContainer } from "@components/ui/chart";
import { sparklinePlotClass } from "@design-system/patterns/chart";
import { cn } from "@lib/utils";
import { Area, AreaChart as RechartsAreaChart, Line, YAxis } from "recharts";

import { pointsToRows, singleSeriesChartConfig } from "../_shared/chart-data";
import { CHART_MARGIN, sparklineChartShellClass } from "../_shared/chart-recharts-styles";
import type { ChartDataPoint } from "../_shared/types";
import { useChartLocale } from "../_shared/use-chart-locale";
import { disableRechartsAnimation } from "../_shared/use-chart-animation";

type SparklineChartProps = {
  data: ChartDataPoint[];
  height?: number;
  colorIndex?: number;
  chartId?: string;
  className?: string;
};

export function SparklineChart({
  data,
  height = 56,
  colorIndex = 0,
  chartId,
  className,
}: SparklineChartProps) {
  const locale = useChartLocale();

  if (data.length === 0) return null;

  const config = singleSeriesChartConfig(colorIndex);
  const rows = pointsToRows(data);

  return (
    <div className={cn(sparklinePlotClass, className)}>
      <ChartContainer
        id={chartId}
        locale={locale}
        config={config}
        className={sparklineChartShellClass}
        style={{ height }}
        initialDimension={{ width: 320, height }}
      >
        <RechartsAreaChart
          data={rows}
          margin={{ top: CHART_MARGIN.top, right: 0, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="sparkline-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-value)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--color-value)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Area
            type="monotone"
            dataKey="value"
            fill="url(#sparkline-fill)"
            stroke="none"
            {...disableRechartsAnimation}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--color-value)"
            strokeWidth={1.75}
            dot={false}
            {...disableRechartsAnimation}
          />
        </RechartsAreaChart>
      </ChartContainer>
    </div>
  );
}
