import { cva } from "class-variance-authority";

export const cardVariants = cva(
  "group/card flex flex-col gap-4 overflow-hidden rounded-xl bg-card text-sm text-card-foreground shadow-xs ring-1 ring-border/60 has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
  {
    variants: {
      size: {
        default: "py-4",
        sm: "gap-3 py-3 has-data-[slot=card-footer]:pb-0 data-[size=sm]:gap-3",
      },
      elevation: {
        flat: "shadow-none",
        raised: "shadow-sm",
        floating: "shadow-md ring-border/40",
      },
    },
    defaultVariants: {
      size: "default",
      elevation: "raised",
    },
  }
);

export const cardHeaderClass =
  "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3";

export const cardTitleClass =
  "text-base leading-snug font-semibold tracking-tight group-data-[size=sm]/card:text-sm";

export const cardDescriptionClass = "text-sm text-muted-foreground";

export const cardContentClass = "px-4 group-data-[size=sm]/card:px-3";

export const cardFooterClass =
  "flex items-center rounded-b-xl border-t border-border/60 bg-muted/40 p-4 group-data-[size=sm]/card:p-3";
