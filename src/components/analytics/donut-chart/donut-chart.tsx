"use client";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@components/ui/chart";
import { cn } from "@lib/utils";
import { Cell, Pie, PieChart as RechartsPieChart } from "recharts";

import { segmentChartConfig, segmentsToRows } from "../_shared/chart-data";
import { useChartLocale } from "../_shared/use-chart-locale";
import {
  analyticsChartShellClass,
  CHART_MARGIN,
  CHART_TOOLTIP_OFFSET,
  chartDonutCenterClass,
  chartDonutCenterLabelClass,
  chartDonutCenterValueClass,
  chartSegmentLegendClass,
  chartSegmentLegendItemClass,
} from "../_shared/chart-recharts-styles";
import type { DonutSegment } from "../_shared/types";
import { subtleRechartsAnimation, useChartAnimationActive } from "../_shared/use-chart-animation";
import { ChartEmptyState } from "../chart-empty-state/chart-empty-state";

type DonutChartProps = {
  segments: DonutSegment[];
  centerLabel?: string;
  centerValue?: string;
  size?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  ariaLabel?: string;
};

export function DonutChart({
  segments,
  centerLabel,
  centerValue,
  size = 200,
  emptyTitle,
  emptyDescription,
  className,
  ariaLabel,
}: DonutChartProps) {
  const locale = useChartLocale();
  const animate = useChartAnimationActive();
  const motion = subtleRechartsAnimation(animate);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  if (total <= 0) {
    if (!emptyTitle) return null;
    return <ChartEmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const config = segmentChartConfig(segments);
  const rows = segmentsToRows(segments);

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div className="relative mx-auto w-full max-w-[200px]" style={{ height: size }}>
        <ChartContainer
          locale={locale}
          config={config}
          className={cn(analyticsChartShellClass, "h-full w-full")}
          style={{ height: size }}
          role="img"
          aria-label={ariaLabel}
        >
          <RechartsPieChart margin={CHART_MARGIN}>
            <ChartTooltip
              offset={CHART_TOOLTIP_OFFSET}
              animationDuration={150}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={rows}
              dataKey="value"
              nameKey="id"
              cx="50%"
              cy="50%"
              innerRadius="58%"
              outerRadius="82%"
              paddingAngle={2}
              strokeWidth={0}
              {...motion}
            >
              {segments.map((segment) => (
                <Cell key={segment.id} fill={`var(--color-${segment.id})`} />
              ))}
            </Pie>
          </RechartsPieChart>
        </ChartContainer>
        {(centerLabel || centerValue) && (
          <div className={chartDonutCenterClass}>
            {centerValue ? <span className={chartDonutCenterValueClass}>{centerValue}</span> : null}
            {centerLabel ? <span className={chartDonutCenterLabelClass}>{centerLabel}</span> : null}
          </div>
        )}
      </div>
      <ul className={chartSegmentLegendClass}>
        {segments.map((segment, index) => (
          <li key={segment.id} className={chartSegmentLegendItemClass}>
            <span
              className="size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: `var(--chart-${((segment.colorIndex ?? index) % 5) + 1})` }}
            />
            <span>{segment.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
