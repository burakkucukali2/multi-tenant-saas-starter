export const chartFrameClass =
  "relative w-full overflow-hidden rounded-lg bg-muted/15 ring-1 ring-inset ring-border/25";

export const chartPlotClass = "relative px-1 py-2";

export const chartEnterClass = "motion-safe:animate-chart-fade-in";

export const chartEnterPlotClass = "motion-safe:chart-enter-plot";

export const chartSparklineEnterClass = "motion-safe:animate-chart-sparkline-enter";

export const chartGridLineClass = "stroke-border/20";

export const chartAxisLineClass = "stroke-border/35";

export const chartCrosshairClass = "stroke-border/50";

export const chartDotClass =
  "fill-background stroke-[2.5] motion-safe:transition-[stroke-width] duration-[var(--duration-fast)] ease-[var(--ease-standard)]";

export const chartBarClass = "opacity-90 motion-safe:transition-opacity duration-[var(--duration-fast)] hover:opacity-100";

export const chartSegmentClass =
  "opacity-90 motion-safe:transition-opacity duration-[var(--duration-fast)] hover:opacity-100";

export const sparklinePlotClass = "relative -mx-2 mt-5 h-14 w-[calc(100%+1rem)]";

export const chartHeaderTitleClass = "text-sm font-medium tracking-tight text-foreground";

export const chartHeaderDescriptionClass = "text-xs leading-relaxed text-muted-foreground/90";

export const chartTooltipSurfaceClass =
  "pointer-events-none rounded-lg border border-border/50 bg-popover/95 px-3 py-2 text-xs shadow-md backdrop-blur-sm";

export const chartTooltipVisibleClass = "opacity-100 translate-y-0";

export const chartTooltipHiddenClass = "pointer-events-none opacity-0 translate-y-1";

export const chartTooltipTransitionClass =
  "motion-safe:transition-[opacity,transform] duration-[var(--duration-fast)] ease-[var(--ease-emphasized)]";

export const chartTooltipLabelClass = "text-[11px] text-muted-foreground";

export const chartTooltipValueClass = "mt-0.5 text-sm font-semibold tabular-nums tracking-tight text-foreground";

export const chartLegendItemClass = "text-[11px] text-muted-foreground/90";

export const trendPillBaseClass =
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums";

export const trendPillPositiveClass = "bg-success/10 text-success";

export const trendPillNegativeClass = "bg-destructive/10 text-destructive";

export const trendPillNeutralClass = "bg-muted/50 text-muted-foreground";
