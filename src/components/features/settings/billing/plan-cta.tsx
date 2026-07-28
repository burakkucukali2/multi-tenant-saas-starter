"use client";

import { Button } from "@components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface PlanCTAProps {
  planId: string;
  isRecommended: boolean;
  isCurrent: boolean;
  isLoading: boolean;
  isUpgrade: boolean;
  isDowngrade: boolean;
  onUpgrade: (planId: string) => void;
}

export function PlanCTA({
  planId,
  isRecommended,
  isCurrent,
  isLoading,
  isUpgrade,
  isDowngrade,
  onUpgrade,
}: PlanCTAProps) {
  const t = useTranslations("pricing.cta");

  let label = t("getStarted");
  if (isCurrent) label = t("currentPlan");
  else if (isUpgrade) label = t("upgrade");
  else if (isDowngrade) label = t("downgrade");

  return (
    <Button
      className="w-full"
      size="lg"
      variant={isRecommended && !isDowngrade ? "default" : "outline"}
      disabled={isCurrent || isLoading}
      onClick={() => onUpgrade(planId)}
    >
      {isLoading ? (
        <>
          <LoaderCircleIcon className="animate-spin" />
          <span>{t("redirecting")}</span>
        </>
      ) : (
        label
      )}
    </Button>
  );
}
