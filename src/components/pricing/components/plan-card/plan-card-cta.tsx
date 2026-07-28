"use client";

import { memo } from "react";
import { Button } from "@components/ui/button";
import { LoaderCircleIcon } from "lucide-react";

import type { PlanCardCtaViewModel } from "@components/pricing/types";

type PlanCardCTAProps = {
  cta: PlanCardCtaViewModel;
};

export const PlanCardCTA = memo(function PlanCardCTA({ cta }: PlanCardCTAProps) {
  return (
    <div className="mt-auto border-t border-border/70 bg-card/80 px-5 py-5 backdrop-blur-sm dark:bg-card/60">
      <Button
        className="h-10 w-full rounded-xl"
        variant={cta.variant ?? "default"}
        disabled={cta.disabled || cta.loading}
        title={cta.disabledTitle}
        onClick={cta.onClick}
      >
        {cta.loading ? (
          <>
            <LoaderCircleIcon className="size-4 animate-spin" />
            <span>{cta.label}</span>
          </>
        ) : (
          cta.label
        )}
      </Button>
    </div>
  );
});
