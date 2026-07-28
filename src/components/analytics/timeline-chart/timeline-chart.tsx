import { analyticsPanelClass } from "@design-system/patterns/analytics";
import { Skeleton } from "@components/ui/skeleton";
import { cn } from "@lib/utils";

import type { TimelineEvent } from "../_shared/types";

type TimelineChartProps = {
  events: TimelineEvent[];
  loading?: boolean;
  className?: string;
};

export function TimelineChart({ events, loading, className }: TimelineChartProps) {
  if (loading) {
    return (
      <div className={cn(analyticsPanelClass, "space-y-5", className)}>
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex gap-4">
            <Skeleton className="size-2 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-3 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <ol className={cn("relative space-y-0", className)}>
      {events.map((event, index) => (
        <li key={event.id} className="relative flex gap-4 pb-9 last:pb-0">
          {index < events.length - 1 ? (
            <span
              className="absolute left-[5px] top-3 h-[calc(100%-6px)] w-px bg-gradient-to-b from-border/70 to-transparent"
              aria-hidden
            />
          ) : null}
          <span
            className="relative z-10 mt-2 size-2.5 shrink-0 rounded-full bg-chart-1 shadow-[0_0_0_4px] shadow-chart-1/10 ring-2 ring-background"
            aria-hidden
          />
          <div className="min-w-0 flex-1 border-b border-border/30 pb-9 last:border-0 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium tracking-tight text-foreground">{event.title}</p>
              <time className="text-[11px] tabular-nums text-muted-foreground/80">{event.timestamp}</time>
            </div>
            {event.description ? (
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{event.description}</p>
            ) : null}
            {event.category ? (
              <span className="mt-2.5 inline-flex rounded-full bg-muted/40 px-2.5 py-0.5 text-[11px] text-muted-foreground">
                {event.category}
              </span>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
