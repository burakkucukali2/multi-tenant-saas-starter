import { skeletonBaseClass, skeletonCardClass } from "@design-system/components/skeleton";
import { cn } from "@lib/utils";

export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn(skeletonBaseClass, className)} {...props} />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-4", i === lines - 1 && lines > 1 ? "w-3/4" : "w-full")}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn(skeletonCardClass, className)}>
      <Skeleton className="h-5 w-2/5" />
      <SkeletonText lines={2} />
    </div>
  );
}
