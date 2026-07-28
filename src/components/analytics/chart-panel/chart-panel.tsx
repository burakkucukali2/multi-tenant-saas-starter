import { analyticsPanelClass } from "@design-system/patterns/analytics";
import {
  chartHeaderDescriptionClass,
  chartHeaderTitleClass,
} from "@design-system/patterns/chart";
import { Skeleton } from "@components/ui/skeleton";
import { cn } from "@lib/utils";

import { ChartEmptyState } from "../chart-empty-state/chart-empty-state";

type ChartPanelProps = {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
  children?: React.ReactNode;
};

export function ChartPanel({
  title,
  description,
  action,
  loading,
  empty,
  emptyTitle,
  emptyDescription,
  className,
  children,
}: ChartPanelProps) {
  return (
    <div className={cn(analyticsPanelClass, "flex flex-col gap-5", className)}>
      {(title || description || action) && (
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            {title ? <h3 className={chartHeaderTitleClass}>{title}</h3> : null}
            {description ? <p className={chartHeaderDescriptionClass}>{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      )}
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-[240px] w-full rounded-lg" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      ) : empty && emptyTitle ? (
        <ChartEmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="relative w-full min-h-0 flex-1 px-0.5">{children}</div>
      )}
    </div>
  );
}
