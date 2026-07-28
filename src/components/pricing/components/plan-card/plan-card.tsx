import { memo } from "react";

import { cn } from "@lib/utils";

import type { PlanCardViewModel } from "@components/pricing/types";
import { PlanCardCTA } from "./plan-card-cta";
import { PlanCardFeatures } from "./plan-card-features";
import { PlanCardHeader } from "./plan-card-header";
import { getPlanCardClassName } from "./plan-card.styles";

type PlanCardProps = {
  model: PlanCardViewModel;
};

export const PlanCard = memo(function PlanCard({ model }: PlanCardProps) {
  const { isCurrent, isHighlighted } = model;

  return (
    <article className={getPlanCardClassName({ isCurrent, isHighlighted })}>
      {(isCurrent || isHighlighted) && (
        <div
          className={cn(
            "absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent",
            isCurrent && "via-primary"
          )}
        />
      )}
      <PlanCardHeader
        name={model.name}
        description={model.description}
        price={model.price}
        discount={model.discount}
        isHighlighted={model.isHighlighted}
        isCurrent={model.isCurrent}
      />
      <PlanCardFeatures features={model.features} />
      <PlanCardCTA cta={model.cta} />
    </article>
  );
});
