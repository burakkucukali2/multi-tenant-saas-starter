import { cva } from "class-variance-authority";

export const alertVariants = cva("relative w-full rounded-lg border px-4 py-3 text-sm", {
  variants: {
    variant: {
      default: "border-border bg-card text-foreground",
      info: "border-info/30 bg-info/8 text-foreground",
      success: "border-success/30 bg-success/8 text-foreground",
      warning: "border-warning/30 bg-warning/8 text-foreground",
      danger: "border-destructive/30 bg-destructive/8 text-foreground",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});
