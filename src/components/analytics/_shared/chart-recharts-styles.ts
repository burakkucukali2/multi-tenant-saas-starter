import { cn } from "@lib/utils";

export const CHART_MARGIN = { top: 12, right: 12, left: 4, bottom: 8 } as const;

export const CHART_TOOLTIP_OFFSET = 12;

const chartGridStyles =
  "[&_.recharts-cartesian-grid-horizontal_line]:stroke-border/15 [&_.recharts-cartesian-grid-vertical_line]:stroke-border/10";

const chartFadeShell = "motion-safe:animate-chart-fade-in";

const chartPlotReveal =
  "[&_.recharts-responsive-container]:motion-safe:animate-chart-reveal [&_.recharts-surface]:motion-safe:animate-chart-reveal";

const chartLineReveal = "[&_.recharts-line-curve]:motion-safe:animate-chart-reveal";

const chartAreaFill =
  "[&_.recharts-area-area]:motion-safe:animate-chart-area-fill-in [&_.recharts-area-curve]:motion-safe:animate-chart-reveal";

export const analyticsChartShellClass = cn(
  "aspect-auto w-full",
  chartFadeShell,
  chartGridStyles,
  chartPlotReveal
);

export const analyticsLineChartClass = cn(analyticsChartShellClass, chartLineReveal);

export const analyticsAreaChartClass = cn(analyticsChartShellClass, chartAreaFill);

export const sparklineChartShellClass = cn(
  "aspect-auto w-full",
  "motion-safe:animate-chart-sparkline-enter",
  "[&_.recharts-layer]:pointer-events-none"
);

export const chartDonutCenterClass =
  "pointer-events-none absolute left-1/2 top-1/2 z-10 flex w-[min(100%,5.5rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center";

export const chartDonutCenterValueClass =
  "block w-full truncate text-xl font-semibold leading-none tabular-nums tracking-tight text-foreground";

export const chartDonutCenterLabelClass =
  "mt-1.5 block w-full truncate text-[11px] leading-snug text-muted-foreground";

export const chartSegmentLegendClass =
  "flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-1";

export const chartSegmentLegendItemClass =
  "inline-flex items-center gap-1.5 text-[11px] text-muted-foreground/90";
