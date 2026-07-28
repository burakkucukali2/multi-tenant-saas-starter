export type ChartDataPoint = {
  label: string;
  value: number;
};

export type ChartSeries = {
  id: string;
  label?: string;
  data: ChartDataPoint[];
  colorIndex?: number;
};

export type TrendDirection = "up" | "down" | "neutral";

export type MetricFormat = "number" | "percent" | "bytes" | "compact";

export type TimelineEvent = {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  category?: string;
};

export type HeatmapCell = {
  row: string;
  column: string;
  value: number;
};

export type ComparisonItem = {
  id: string;
  label: string;
  current: number;
  previous: number;
};

export type DonutSegment = {
  id: string;
  label: string;
  value: number;
  colorIndex?: number;
};
