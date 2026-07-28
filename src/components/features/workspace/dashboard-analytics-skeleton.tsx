import { KpiGridSkeleton } from "@components/analytics";
import { dashboardContentClass, dashboardSectionClass } from "@design-system/layouts/dashboard";
import { Skeleton } from "@components/ui/skeleton";

export function DashboardAnalyticsSkeleton() {
  return (
    <div className={dashboardContentClass} aria-hidden>
      <section className={dashboardSectionClass}>
        <Skeleton className="h-5 w-40" />
        <KpiGridSkeleton />
      </section>
      <section className={dashboardSectionClass}>
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-[300px] w-full rounded-xl" />
      </section>
      <section className={dashboardSectionClass}>
        <Skeleton className="h-5 w-44" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </section>
    </div>
  );
}
