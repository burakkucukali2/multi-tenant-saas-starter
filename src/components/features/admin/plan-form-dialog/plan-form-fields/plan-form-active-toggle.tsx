"use client";

import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import { useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

export function PlanFormActiveToggle({ form, setField }: FieldProps) {
  const t = useTranslations("admin.planForm");
  return (
    <div className="flex items-center gap-2">
      <input
        id="is_active"
        type="checkbox"
        checked={form.is_active}
        onChange={e => setField("is_active", e.target.checked)}
        className="h-4 w-4 rounded border-input accent-primary"
      />
      <label htmlFor="is_active" className="text-sm font-medium">
        {t("active")}
      </label>
      <span className="text-xs text-muted-foreground">{t("activeHint")}</span>
    </div>
  );
}
