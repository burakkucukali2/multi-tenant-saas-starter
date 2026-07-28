import { cn } from "@lib/utils";

type PlanCardSurfaceInput = {
  isCurrent?: boolean;
  isHighlighted?: boolean;
};

export function getPlanCardClassName({ isCurrent, isHighlighted }: PlanCardSurfaceInput) {
  return cn(
    "group relative flex h-full min-h-0 flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm ring-1 ring-border/40 transition-all duration-300 ease-out dark:border-border/60 dark:shadow-none dark:ring-foreground/10",
    isCurrent &&
      "border-primary/30 bg-primary/[0.02] shadow-md ring-2 ring-primary/20 dark:bg-primary/[0.03] dark:ring-primary/20",
    isHighlighted &&
      !isCurrent &&
      "border-primary/25 shadow-md ring-primary/20 hover:-translate-y-0.5 hover:shadow-lg dark:shadow-primary/5 dark:ring-primary/15",
    !isCurrent &&
      !isHighlighted &&
      "hover:-translate-y-0.5 hover:border-border hover:shadow-md dark:hover:shadow-sm"
  );
}

export function getPlanCardHeaderClassName({ isCurrent, isHighlighted }: PlanCardSurfaceInput) {
  return cn(
    "relative flex flex-col gap-5 border-b border-border/70 px-5 py-5",
    isCurrent && "bg-gradient-to-b from-primary/10 to-card dark:from-primary/10 dark:to-card",
    isHighlighted &&
      !isCurrent &&
      "bg-gradient-to-br from-primary/8 via-muted/60 to-card dark:from-primary/10 dark:via-muted/40 dark:to-card",
    !isCurrent &&
      !isHighlighted &&
      "bg-gradient-to-b from-muted/80 to-card dark:from-muted/30 dark:to-card"
  );
}
