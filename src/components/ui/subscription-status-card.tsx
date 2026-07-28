import type { ReactNode } from "react";

import { cn } from "@lib/utils";
import { type VariantProps, cva } from "class-variance-authority";
import { LoaderCircleIcon } from "lucide-react";

const subscriptionStatusCardVariants = cva(
  "flex items-start gap-3 rounded-xl border p-4",
  {
    variants: {
      variant: {
        warning:
          "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
        info: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30",
        danger:
          "border-destructive/30 bg-destructive/5 dark:border-destructive/40 dark:bg-destructive/10",
        neutral: "border-border bg-muted/30",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

const iconVariants = cva("mt-0.5 size-5 shrink-0", {
  variants: {
    variant: {
      warning: "text-amber-600 dark:text-amber-400",
      info: "text-blue-600 dark:text-blue-400",
      danger: "text-destructive",
      neutral: "text-muted-foreground",
    },
  },
  defaultVariants: { variant: "neutral" },
});

const titleVariants = cva("text-sm font-medium", {
  variants: {
    variant: {
      warning: "text-amber-900 dark:text-amber-100",
      info: "text-blue-900 dark:text-blue-100",
      danger: "text-destructive",
      neutral: "text-foreground",
    },
  },
  defaultVariants: { variant: "neutral" },
});

const descriptionVariants = cva("text-sm", {
  variants: {
    variant: {
      warning: "text-amber-700 dark:text-amber-400",
      info: "text-blue-700 dark:text-blue-400",
      danger: "text-destructive/80",
      neutral: "text-muted-foreground",
    },
  },
  defaultVariants: { variant: "neutral" },
});

const actionVariants = cva(
  "inline-flex shrink-0 items-center gap-1.5 self-center text-sm font-medium underline underline-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        warning: "text-amber-700 hover:text-amber-900 dark:text-amber-300 dark:hover:text-amber-100",
        info: "text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-100",
        danger: "text-destructive hover:text-destructive/80",
        neutral: "text-foreground hover:text-muted-foreground",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

export interface SubscriptionStatusCardAction {
  label: string;
  onClick: () => void;
  loading?: boolean;
}
export interface SubscriptionStatusCardProps
  extends VariantProps<typeof subscriptionStatusCardVariants> {
  icon: ReactNode;
  title: string;
  description: string;
  action?: SubscriptionStatusCardAction;
  className?: string;
}
export function SubscriptionStatusCard({
  variant = "neutral",
  icon,
  title,
  description,
  action,
  className,
}: SubscriptionStatusCardProps) {
  return (
    <div
      data-slot="subscription-status-card"
      data-variant={variant}
      className={cn(subscriptionStatusCardVariants({ variant }), className)}
    >
      <span className={cn(iconVariants({ variant }))}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className={cn(titleVariants({ variant }))}>{title}</p>
        <p className={cn(descriptionVariants({ variant }))}>{description}</p>
      </div>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          disabled={action.loading}
          className={cn(actionVariants({ variant }))}
        >
          {action.loading && <LoaderCircleIcon className="size-3.5 animate-spin" />}
          {action.label}
        </button>
      )}
    </div>
  );
}
