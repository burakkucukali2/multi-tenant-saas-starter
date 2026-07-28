"use client";

import { useState } from "react";

import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import { Input } from "@components/ui/input";
import {
  useAdminBillingSettings,
  useAdminBillingSettingsMutation,
} from "@modules/admin/hooks/useAdmin";
import type { AdminBillingSettings } from "@modules/admin/types";
import { PercentIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface YearlyDiscountSectionProps {
  initialBillingSettings: AdminBillingSettings;
}

export function YearlyDiscountSection({ initialBillingSettings }: YearlyDiscountSectionProps) {
  const t = useTranslations("admin.plans.yearlyDiscount");
  const { data: billingSettings = initialBillingSettings } =
    useAdminBillingSettings(initialBillingSettings);
  const mutation = useAdminBillingSettingsMutation();
  const [value, setValue] = useState(
    billingSettings.yearly_discount_percentage !== null
      ? String(billingSettings.yearly_discount_percentage)
      : ""
  );
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    const trimmed = value.trim();
    if (trimmed) {
      const parsed = Number(trimmed);
      if (!/^\d+$/.test(trimmed) || parsed < 1 || parsed > 99) {
        setError(t("validation"));
        return;
      }
    }

    setError(null);
    await mutation.update({
      yearly_discount_percentage: trimmed ? Number(trimmed) : null,
    });
  }

  const isDirty =
    value.trim() !==
    (billingSettings.yearly_discount_percentage !== null
      ? String(billingSettings.yearly_discount_percentage)
      : "");

  return (
    <Card>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <PercentIcon className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold">{t("title")}</h2>
              <p className="text-sm text-muted-foreground">{t("description")}</p>
            </div>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-80">
          <div className="flex gap-2">
            <Input
              type="number"
              min={1}
              max={99}
              placeholder={t("placeholder")}
              value={value}
              onChange={event => {
                setValue(event.target.value);
                setError(null);
              }}
              aria-invalid={!!error}
            />
            <Button onClick={handleSave} disabled={!isDirty || mutation.isPending}>
              {mutation.isPending ? t("saving") : t("save")}
            </Button>
          </div>
          <p className={error ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
            {error ?? t("hint")}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
