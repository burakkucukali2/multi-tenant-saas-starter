"use client";

import type { PlanFormErrors } from "@modules/admin/schema/plan.schema";
import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import { CurrencyInput } from "@components/ui/currency-input";
import { Input } from "@components/ui/input";
import { formatMoneyInputFromMinorUnits } from "@lib/money";
import { useLocale, useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  errors: PlanFormErrors;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

export function PlanFormPriceFields({ form, errors, setField }: FieldProps) {
  const t = useTranslations("admin.planForm");
  const locale = useLocale();
  const placeholder = formatMoneyInputFromMinorUnits(2900, form.currency || "usd", locale);

  return (
    <div className="space-y-3 rounded-xl border border-border p-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm font-medium">
            {t("price")}{" "}
            <span className="font-normal text-muted-foreground">{t("priceSuffix")}</span>
          </label>
          <CurrencyInput
            value={form.price_amount}
            currency={form.currency || "usd"}
            locale={locale}
            onValueChange={value => setField("price_amount", value)}
            placeholder={placeholder}
            aria-invalid={!!errors.price_amount}
          />
          {errors.price_amount && <p className="text-xs text-destructive">{errors.price_amount}</p>}
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">{t("currency")}</label>
          <Input
            value={form.currency}
            onChange={e => setField("currency", e.target.value.toLowerCase())}
            placeholder="usd"
            aria-invalid={!!errors.currency}
          />
          {errors.currency && <p className="text-xs text-destructive">{errors.currency}</p>}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{t("globalYearlyDiscountHint")}</p>
    </div>
  );
}
