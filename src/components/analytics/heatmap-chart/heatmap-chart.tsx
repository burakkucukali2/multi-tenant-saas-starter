import { chartEnterClass } from "@design-system/patterns/chart";
import { cn } from "@lib/utils";

import { getChartColorVar } from "../_shared/chart-colors";
import type { HeatmapCell } from "../_shared/types";
import { ChartEmptyState } from "../chart-empty-state/chart-empty-state";

type HeatmapChartProps = {
  cells: HeatmapCell[];
  rows: string[];
  columns: string[];
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
};

export function HeatmapChart({
  cells,
  rows,
  columns,
  emptyTitle,
  emptyDescription,
  className,
}: HeatmapChartProps) {
  if (cells.length === 0) {
    if (!emptyTitle) return null;
    return <ChartEmptyState title={emptyTitle} description={emptyDescription} className={className} />;
  }

  const max = Math.max(...cells.map((cell) => cell.value), 1);
  const lookup = new Map(cells.map((cell) => [`${cell.row}:${cell.column}`, cell.value]));
  const token = getChartColorVar(0);

  return (
    <div className={cn("overflow-x-auto rounded-lg bg-muted/15 p-3 ring-1 ring-inset ring-border/25", chartEnterClass, className)}>
      <div
        className="inline-grid gap-1.5"
        style={{ gridTemplateColumns: `auto repeat(${columns.length}, minmax(2.5rem, 1fr))` }}
      >
        <div />
        {columns.map((column) => (
          <div key={column} className="px-1 text-center text-[10px] font-medium text-muted-foreground/70">
            {column}
          </div>
        ))}
        {rows.map((row) => (
          <div key={row} className="contents">
            <div className="pr-2 text-right text-[10px] font-medium text-muted-foreground/70">{row}</div>
            {columns.map((column) => {
              const value = lookup.get(`${row}:${column}`) ?? 0;
              const intensity = value / max;
              return (
                <div
                  key={`${row}-${column}`}
                  className="aspect-square min-h-7 rounded-md ring-1 ring-border/30 motion-safe:transition-[opacity] motion-safe:duration-[var(--duration-fast)] hover:ring-border/50"
                  style={{
                    backgroundColor: token,
                    opacity: 0.08 + intensity * 0.72,
                  }}
                  title={`${value}`}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
