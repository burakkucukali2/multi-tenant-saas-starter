import { memo } from "react";
import { Check } from "lucide-react";

import type { FeatureItem } from "@components/pricing/types";

type PlanCardFeaturesProps = {
  features: FeatureItem[];
};

export const PlanCardFeatures = memo(function PlanCardFeatures({ features }: PlanCardFeaturesProps) {
  return (
    <div className="flex flex-1 flex-col px-5 py-3">
      <ul className="flex flex-col gap-1">
        {features.map(({ key, label, value }) => (
          <li
            key={key}
            className="flex items-start gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-muted/50 dark:hover:bg-muted/20"
          >
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/10">
              <Check className="size-3 stroke-[2.5] text-primary" />
            </span>
            <span className="flex min-w-0 flex-col gap-0">
              <span className="text-sm font-medium leading-snug text-foreground">{label}</span>
              <span className="text-xs leading-snug text-muted-foreground">{value}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
});
