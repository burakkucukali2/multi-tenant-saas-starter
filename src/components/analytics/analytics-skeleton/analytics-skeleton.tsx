import { dashboardKpiGridClass, dashboardSectionClass } from "@design-system/layouts/dashboard";
import { analyticsPanelClass } from "@design-system/patterns/analytics";
import { Skeleton } from "@components/ui/skeleton";
import { cn } from "@lib/utils";

export function KpiGridSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(dashboardKpiGridClass, className)}>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className={analyticsPanelClass}>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-8 w-28" />
          <Skeleton className="mt-2 h-3 w-16" />
          <Skeleton className="mt-4 h-12 w-full" />
        </div>
      ))}
    </div>
  );
}

export function AnalyticsSectionSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(dashboardSectionClass, className)}>
      <Skeleton className="h-5 w-40" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={analyticsPanelClass}>
          <Skeleton className="h-[260px] w-full rounded-lg" />
        </div>
        <div className={analyticsPanelClass}>
          <Skeleton className="h-[260px] w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ActivityFeedSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(analyticsPanelClass, "space-y-4", className)}>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <Skeleton className="size-2.5 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
