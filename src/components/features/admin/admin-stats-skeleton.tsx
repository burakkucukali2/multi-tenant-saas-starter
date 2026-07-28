import { Card, CardContent, CardHeader } from "@components/ui/card";
import { Skeleton } from "@components/ui/skeleton";

function SkeletonStatCard({ withDescription = false }: { withDescription?: boolean }) {
  return (
    <Card className="gap-3">
      <CardHeader className="flex-row items-center justify-between pb-0">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="size-4 rounded" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-16" />
        {withDescription && <Skeleton className="mt-1 h-3 w-36" />}
      </CardContent>
    </Card>
  );
}

export function AdminStatsSkeleton() {
  return (
    <>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard withDescription />
      </div>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard />
        <SkeletonStatCard withDescription />
      </div>
    </>
  );
}
