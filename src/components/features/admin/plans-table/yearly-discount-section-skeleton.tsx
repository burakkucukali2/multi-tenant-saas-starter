import { Skeleton } from "@components/ui/skeleton";
import { Card, CardContent } from "@components/ui/card";

export function YearlyDiscountSectionSkeleton() {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Skeleton className="size-8 rounded-lg" />
            <div className="space-y-1">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-80">
          <div className="flex gap-2">
            <Skeleton className="h-9 flex-1 rounded-md" />
            <Skeleton className="h-9 w-16 rounded-md" />
          </div>
          <Skeleton className="h-3 w-40" />
        </div>
      </CardContent>
    </Card>
  );
}
