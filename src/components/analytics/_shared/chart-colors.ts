export const CHART_COLOR_VARS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

export const CHART_STROKE_CLASSES = [
  "stroke-chart-1",
  "stroke-chart-2",
  "stroke-chart-3",
  "stroke-chart-4",
  "stroke-chart-5",
] as const;

export const CHART_FILL_CLASSES = [
  "fill-chart-1",
  "fill-chart-2",
  "fill-chart-3",
  "fill-chart-4",
  "fill-chart-5",
] as const;

export function getChartColorVar(index = 0): string {
  return CHART_COLOR_VARS[index % CHART_COLOR_VARS.length];
}

export function getChartStrokeClass(index = 0): string {
  return CHART_STROKE_CLASSES[index % CHART_STROKE_CLASSES.length];
}

export function getChartFillClass(index = 0): string {
  return CHART_FILL_CLASSES[index % CHART_FILL_CLASSES.length];
}
