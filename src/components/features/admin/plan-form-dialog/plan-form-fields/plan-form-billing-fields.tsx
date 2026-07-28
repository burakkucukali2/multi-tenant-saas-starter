"use client";

import { BILLING_MODELS, INTERVALS } from "@components/features/admin/plan-form-dialog/config";
import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@components/ui/select";
import { useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

export function PlanFormBillingFields({ form, setField }: FieldProps) {
  const t = useTranslations("admin");
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1">
        <label className="text-sm font-medium">{t("planForm.billingModel")}</label>
        <Select
          value={form.billing_model}
          onValueChange={v => setField("billing_model", v as FormState["billing_model"])}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start" className="z-[60]">
            {BILLING_MODELS.map(m => (
              <SelectItem key={m.value} value={m.value}>
                {t(`plans.billingModels.${m.value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">{t("planForm.interval")}</label>
        <Select
          value={form.interval}
          onValueChange={v => setField("interval", v as FormState["interval"])}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start" className="z-[60]">
            {INTERVALS.map(i => (
              <SelectItem key={i.value} value={i.value}>
                {t(`plans.intervals.${i.value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
