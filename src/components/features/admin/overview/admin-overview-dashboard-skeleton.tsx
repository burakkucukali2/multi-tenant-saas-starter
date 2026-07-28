import { KpiGridSkeleton } from "@components/analytics";
import { Card, CardContent, CardHeader } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";
import { dashboardKpiGridClass, dashboardSectionClass } from "@design-system/layouts/dashboard";

function ChartCardSkeleton({ tall = false }: { tall?: boolean }) {
  return (
    <Card className="gap-4 border-border/40 p-6">
      <CardHeader className="p-0">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-2 h-3 w-56" />
      </CardHeader>
      <CardContent className="p-0">
        <Skeleton className={tall ? "h-[240px] w-full rounded-lg" : "h-[200px] w-full rounded-lg"} />
      </CardContent>
    </Card>
  );
}

export function AdminOverviewDashboardSkeleton() {
  return (
    <div className="mb-8 space-y-8">
      <KpiGridSkeleton />
      <div className={dashboardKpiGridClass}>
        <ChartCardSkeleton />
        <ChartCardSkeleton />
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
      <section className={dashboardSectionClass}>
        <Skeleton className="h-4 w-32" />
        <div className="space-y-8">
          <ChartCardSkeleton tall />
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCardSkeleton />
            <ChartCardSkeleton />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCardSkeleton tall />
            <ChartCardSkeleton />
          </div>
        </div>
      </section>
    </div>
  );
}
