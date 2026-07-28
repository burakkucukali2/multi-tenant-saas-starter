import type { ChartConfig } from "@components/ui/chart";

import type { ChartDataPoint, ChartSeries, DonutSegment } from "./types";

export const CHART_LABEL_KEY = "label";

export function seriesToRows(series: ChartSeries[]): Record<string, string | number>[] {
  const labels = series[0]?.data.map((point) => point.label) ?? [];
  return labels.map((label, index) => {
    const row: Record<string, string | number> = { [CHART_LABEL_KEY]: label };
    for (const item of series) {
      row[item.id] = item.data[index]?.value ?? 0;
    }
    return row;
  });
}

export function pointsToRows(data: ChartDataPoint[]): Record<string, string | number>[] {
  return data.map((point) => ({
    [CHART_LABEL_KEY]: point.label,
    value: point.value,
  }));
}

export function seriesChartConfig(series: ChartSeries[]): ChartConfig {
  return Object.fromEntries(
    series.map((item, index) => [
      item.id,
      {
        label: item.label ?? item.id,
        color: `var(--chart-${((item.colorIndex ?? index) % 5) + 1})`,
      },
    ])
  );
}

export function singleSeriesChartConfig(colorIndex: number, label = "value"): ChartConfig {
  return {
    value: {
      label,
      color: `var(--chart-${(colorIndex % 5) + 1})`,
    },
  };
}

export function segmentChartConfig(segments: DonutSegment[]): ChartConfig {
  return Object.fromEntries(
    segments.map((segment, index) => [
      segment.id,
      {
        label: segment.label,
        color: `var(--chart-${((segment.colorIndex ?? index) % 5) + 1})`,
      },
    ])
  );
}

export function segmentsToRows(segments: DonutSegment[]): Record<string, string | number>[] {
  return segments.map((segment) => ({
    id: segment.id,
    label: segment.label,
    value: segment.value,
  }));
}
