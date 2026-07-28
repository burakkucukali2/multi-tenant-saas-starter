import { LineChart } from "../line-chart/line-chart";
import { ChartPanel } from "../chart-panel/chart-panel";
import type { ChartSeries } from "../_shared/types";

type UsageChartProps = {
  title?: string;
  description?: string;
  series: ChartSeries[];
  loading?: boolean;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
};

export function UsageChart({
  title,
  description,
  series,
  loading,
  empty,
  emptyTitle,
  emptyDescription,
  className,
}: UsageChartProps) {
  return (
    <ChartPanel
      title={title}
      description={description}
      loading={loading}
      empty={empty}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      className={className}
    >
      <LineChart series={series} height={280} showGrid={false} showAxis={false} />
    </ChartPanel>
  );
}
