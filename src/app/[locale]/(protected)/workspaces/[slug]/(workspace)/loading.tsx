import { Skeleton, SkeletonText } from "@components/ui/skeleton";

export default function WorkspacePageLoading() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="space-y-3 rounded-lg border border-border p-4">
            <Skeleton className="h-5 w-2/5" />
            <SkeletonText lines={2} />
          </div>
        ))}
      </div>
    </div>
  );
}
