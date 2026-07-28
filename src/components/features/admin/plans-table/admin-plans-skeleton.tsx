import { Skeleton } from "@components/ui/skeleton";
import { Card, CardContent } from "@components/ui/card";

import { PlansTableSkeleton } from "./plans-table-skeleton";
import { YearlyDiscountSectionSkeleton } from "./yearly-discount-section-skeleton";

export function AdminPlansSkeleton() {
  return (
    <>
      <div className="mb-4 flex items-end justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>

      <div className="mb-6">
        <YearlyDiscountSectionSkeleton />
      </div>

      <Card className="overflow-hidden p-0">
        <CardContent className="p-0">
          <PlansTableSkeleton />
        </CardContent>
      </Card>
    </>
  );
}
