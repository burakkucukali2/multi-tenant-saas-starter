import { AreaChart } from "../area-chart/area-chart";
import { ChartPanel } from "../chart-panel/chart-panel";
import type { ChartSeries } from "../_shared/types";

type ActivityChartProps = {
  title?: string;
  description?: string;
  series: ChartSeries[];
  loading?: boolean;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
};

export function ActivityChart({
  title,
  description,
  series,
  loading,
  empty,
  emptyTitle,
  emptyDescription,
  className,
}: ActivityChartProps) {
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
      <AreaChart series={series} height={280} showGrid={false} showAxis={false} ariaLabel={title} />
    </ChartPanel>
  );
}
