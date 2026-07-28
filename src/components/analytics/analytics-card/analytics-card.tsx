import { analyticsPanelClass } from "@design-system/patterns/analytics";
import {
  chartHeaderDescriptionClass,
  chartHeaderTitleClass,
} from "@design-system/patterns/chart";
import { Skeleton } from "@components/ui/skeleton";
import { cn } from "@lib/utils";

type AnalyticsCardProps = {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  loading?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function AnalyticsCard({
  title,
  description,
  action,
  loading,
  className,
  children,
}: AnalyticsCardProps) {
  return (
    <div className={cn(analyticsPanelClass, "flex flex-col gap-5", className)}>
      {(title || description || action) && (
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            {title ? <h3 className={chartHeaderTitleClass}>{title}</h3> : null}
            {description ? <p className={chartHeaderDescriptionClass}>{description}</p> : null}
          </div>
          {action}
        </div>
      )}
      {loading ? (
        <Skeleton className="min-h-[8rem] w-full rounded-lg" />
      ) : (
        <div className="relative w-full px-0.5">{children}</div>
      )}
    </div>
  );
}
