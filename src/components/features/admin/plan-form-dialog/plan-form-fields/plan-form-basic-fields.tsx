"use client";

import type { PlanFormErrors } from "@modules/admin/schema/plan.schema";
import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import { Input } from "@components/ui/input";
import { useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  errors: PlanFormErrors;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

export function PlanFormBasicFields({ form, errors, setField }: FieldProps) {
  const t = useTranslations("admin.planForm");
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1">
        <label className="text-sm font-medium">{t("name")}</label>
        <Input
          value={form.name}
          onChange={e => setField("name", e.target.value)}
          placeholder="Pro"
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">{t("slug")}</label>
        <Input
          value={form.slug}
          onChange={e => setField("slug", e.target.value.toLowerCase())}
          placeholder="pro"
          aria-invalid={!!errors.slug}
        />
        {errors.slug && <p className="text-xs text-destructive">{errors.slug}</p>}
      </div>
    </div>
  );
}
