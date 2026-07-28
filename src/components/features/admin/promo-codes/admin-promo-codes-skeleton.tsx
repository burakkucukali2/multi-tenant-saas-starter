import { Skeleton } from "@components/ui/skeleton";
import { Card, CardContent } from "@components/ui/card";

import { PromoCodesTableSkeleton } from "./promo-codes-table-skeleton";

export function AdminPromoCodesSkeleton() {
  return (
    <>
      <div className="mb-4 flex items-end justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-28 rounded-md" />
      </div>

      <Card className="overflow-hidden p-0">
        <CardContent className="p-0">
          <PromoCodesTableSkeleton />
        </CardContent>
      </Card>
    </>
  );
}
