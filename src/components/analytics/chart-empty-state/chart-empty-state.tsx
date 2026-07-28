import { emptyStateDescriptionClass, emptyStateTitleClass } from "@design-system/components/empty-state";
import { chartFrameClass } from "@design-system/patterns/chart";
import { cn } from "@lib/utils";
import { BarChart3 } from "lucide-react";

type ChartEmptyStateProps = {
  title: string;
  description?: string;
  className?: string;
};

export function ChartEmptyState({ title, description, className }: ChartEmptyStateProps) {
  return (
    <div
      className={cn(
        chartFrameClass,
        "flex min-h-[12rem] flex-col items-center justify-center gap-3 px-6 py-12 text-center",
        className
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-muted/30 ring-1 ring-border/30">
        <BarChart3 className="size-5 text-muted-foreground/70" aria-hidden />
      </div>
      <p className={emptyStateTitleClass}>{title}</p>
      {description ? <p className={emptyStateDescriptionClass}>{description}</p> : null}
    </div>
  );
}
