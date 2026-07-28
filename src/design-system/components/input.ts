import { cva } from "class-variance-authority";

import { disabledState, focusRing, invalidState } from "./_shared";

export const inputVariants = cva(
  [
    "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base shadow-xs",
    "transition-[color,box-shadow,background-color] duration-[var(--duration-fast)]",
    "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
    "placeholder:text-muted-foreground",
    focusRing,
    disabledState,
    invalidState,
    "md:text-sm dark:bg-input/30 dark:disabled:bg-input/80",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-7 text-xs px-2",
        md: "h-8",
        lg: "h-9 px-3 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);
