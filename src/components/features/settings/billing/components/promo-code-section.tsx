"use client";

import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import type { AppliedPromo } from "@modules/billing/types";
import { CheckCircle2Icon, LoaderCircleIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface PromoCodeSectionProps {
  promoCode: string;
  setPromoCode: (value: string) => void;
  promoError: string | null;
  promoValidating: boolean;
  appliedPromo: AppliedPromo | null;
  applyPromoCode: () => void;
  removePromoCode: () => void;
}

export function PromoCodeSection({
  promoCode,
  setPromoCode,
  promoError,
  promoValidating,
  appliedPromo,
  applyPromoCode,
  removePromoCode,
}: PromoCodeSectionProps) {
  const t = useTranslations("settings.billing");

  if (appliedPromo) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 dark:border-emerald-800 dark:bg-emerald-950/30">
          <CheckCircle2Icon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span className="font-mono text-sm font-medium">{appliedPromo.code}</span>
          <span className="ml-auto text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            {appliedPromo.discountLabel}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={removePromoCode}
          className="shrink-0 text-muted-foreground hover:text-foreground"
        >
          <XIcon className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <Input
          className="h-9 font-mono text-sm uppercase tracking-widest"
          placeholder={t("promoCodePlaceholder")}
          value={promoCode}
          onChange={e => setPromoCode(e.target.value)}
          onKeyDown={e => e.key === "Enter" && applyPromoCode()}
          disabled={promoValidating}
        />
        <Button
          variant="outline"
          size="sm"
          className="h-9 shrink-0 px-4"
          onClick={applyPromoCode}
          disabled={!promoCode.trim() || promoValidating}
        >
          {promoValidating ? <LoaderCircleIcon className="size-4 animate-spin" /> : t("apply")}
        </Button>
      </div>
      {promoError && <p className="text-xs text-destructive">{promoError}</p>}
    </div>
  );
}
