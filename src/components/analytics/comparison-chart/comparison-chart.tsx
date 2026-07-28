import { chartEnterClass } from "@design-system/patterns/chart";
import { cn } from "@lib/utils";

import { getChartColorVar } from "../_shared/chart-colors";
import { formatMetricValue } from "../_shared/format-metric";
import type { ComparisonItem } from "../_shared/types";

type ComparisonChartProps = {
  items: ComparisonItem[];
  className?: string;
};

export function ComparisonChart({ items, className }: ComparisonChartProps) {
  const max = Math.max(...items.map((item) => Math.max(item.current, item.previous)), 1);

  return (
    <ul className={cn("space-y-5", chartEnterClass, className)}>
      {items.map((item, index) => {
        const currentWidth = (item.current / max) * 100;
        const previousWidth = (item.previous / max) * 100;
        const delta =
          item.previous === 0 ? 100 : ((item.current - item.previous) / item.previous) * 100;
        const token = getChartColorVar(index);
        return (
          <li key={item.id} className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-medium text-foreground">{item.label}</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {formatMetricValue(item.current, "compact")}
                <span className={delta >= 0 ? "text-success" : "text-destructive"}>
                  {` · ${delta >= 0 ? "+" : ""}${delta.toFixed(0)}%`}
                </span>
              </span>
            </div>
            <div className="space-y-2">
              <div className="h-1.5 overflow-hidden rounded-full bg-muted/40">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${currentWidth}%`, backgroundColor: token }}
                />
              </div>
              <div className="h-1 overflow-hidden rounded-full bg-muted/25">
                <div
                  className="h-full rounded-full bg-muted-foreground/25"
                  style={{ width: `${previousWidth}%` }}
                />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
