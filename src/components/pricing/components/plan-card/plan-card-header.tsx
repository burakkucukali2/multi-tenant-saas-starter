"use client";

import { memo } from "react";
import { SparklesIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { PlanCardViewModel } from "@components/pricing/types";
import { PlanCardPrice } from "./plan-card-price";
import { getPlanCardHeaderClassName } from "./plan-card.styles";

type PlanCardHeaderProps = Pick<
  PlanCardViewModel,
  "name" | "description" | "price" | "discount" | "isHighlighted" | "isCurrent"
>;

export const PlanCardHeader = memo(function PlanCardHeader({
  name,
  description,
  price,
  discount,
  isHighlighted,
  isCurrent,
}: PlanCardHeaderProps) {
  const t = useTranslations("pricing");

  return (
    <div className={getPlanCardHeaderClassName({ isCurrent, isHighlighted })}>
      <div className="flex min-h-7 items-center gap-2">
        {isCurrent && (
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-card/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary shadow-sm backdrop-blur-sm">
            {t("yourPlan")}
          </span>
        )}
        {isHighlighted && !isCurrent && (
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-foreground shadow-sm">
            <SparklesIcon className="size-3" />
            {t("mostPopular")}
          </span>
        )}
      </div>
      <div className="space-y-2">
        <p className="min-h-7 text-xl font-semibold tracking-tight text-foreground line-clamp-1">
          {name}
        </p>
        <div className="min-h-10">
          {description ? (
            <p className="text-sm leading-relaxed text-muted-foreground line-clamp-2">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div className="flex w-full justify-center">
        <PlanCardPrice discount={discount} price={price} />
      </div>
    </div>
  );
});
