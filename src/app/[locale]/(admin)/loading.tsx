import { Skeleton, SkeletonText } from "@components/ui/skeleton";

// Suspense fallback for admin panel pages.
// AdminShell stays mounted; only the inner page content is replaced.
export default function AdminPageLoading() {
  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Toolbar row */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-40" />
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
        </div>
      </div>

      {/* Table skeleton */}
      <div className="rounded-lg border border-border overflow-hidden">
        {/* Header row */}
        <div className="flex gap-4 border-b border-border bg-muted/40 px-4 py-3">
          {[140, 200, 100, 80].map((w, i) => (
            <Skeleton key={i} className="h-4 rounded" style={{ width: w }} />
          ))}
        </div>

        {/* Data rows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex gap-4 items-center border-b border-border last:border-0 px-4 py-3"
          >
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-4 w-16 ml-auto" />
          </div>
        ))}
      </div>

      <SkeletonText lines={1} className="w-1/4" />
    </div>
  );
}
