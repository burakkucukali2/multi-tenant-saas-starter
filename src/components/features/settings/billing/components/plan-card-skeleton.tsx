import { Skeleton } from "@components/ui/skeleton";

const FEATURE_WIDTHS = ["w-40", "w-52", "w-36", "w-44", "w-48"];

export function PlanCardSkeleton() {
  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm ring-1 ring-border/40 dark:border-border/60 dark:shadow-none dark:ring-foreground/10">
      <div className="flex flex-col gap-5 border-b border-border/70 bg-gradient-to-b from-muted/80 to-card px-5 py-5 dark:from-muted/30 dark:to-card">
        <Skeleton className="h-5 w-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-10 w-full max-w-[220px]" />
        </div>
        <div className="flex w-full justify-center">
          <div className="flex w-full max-w-48 flex-col items-center gap-1 rounded-2xl border border-border/70 bg-gradient-to-br from-card via-card to-muted/70 px-3 py-2.5 shadow-sm ring-1 ring-border/40 dark:from-card dark:via-card dark:to-muted/20 dark:shadow-none">
            <div className="flex items-baseline gap-1.5">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-4 w-10" />
            </div>
            <Skeleton className="h-4 w-16" />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1 px-5 py-3">
        {FEATURE_WIDTHS.map((width, index) => (
          <div key={index} className="flex items-start gap-2.5 rounded-lg px-1.5 py-1">
            <Skeleton className="size-6 shrink-0 rounded-full" />
            <div className="flex flex-col gap-0.5">
              <Skeleton className={`h-4 ${width}`} />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-auto border-t border-border/70 bg-card/80 px-5 py-5 dark:bg-card/60">
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    </div>
  );
}
