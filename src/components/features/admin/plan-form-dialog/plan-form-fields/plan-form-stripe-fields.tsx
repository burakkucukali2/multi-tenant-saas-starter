"use client";

import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import { Input } from "@components/ui/input";
import { useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

export function PlanFormStripeFields({ form, setField }: FieldProps) {
  const t = useTranslations("admin.planForm");
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1">
        <label className="text-sm font-medium">
          {t("stripeProductId")}{" "}
          <span className="font-normal text-muted-foreground">{t("optional")}</span>
        </label>
        <Input
          value={form.stripe_product_id}
          onChange={e => setField("stripe_product_id", e.target.value)}
          placeholder="prod_..."
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">
          {t("stripePriceId")}{" "}
          <span className="font-normal text-muted-foreground">{t("optional")}</span>
        </label>
        <Input
          value={form.stripe_price_id}
          onChange={e => setField("stripe_price_id", e.target.value)}
          placeholder="price_..."
        />
      </div>
    </div>
  );
}
