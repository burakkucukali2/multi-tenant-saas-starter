"use client";

import type { PlanFormErrors } from "@modules/admin/schema/plan.schema";
import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import { Textarea } from "@components/ui/textarea";
import { cn } from "@lib/utils";
import { useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  errors: PlanFormErrors;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

export function PlanFormJsonFields({ form, errors, setField }: FieldProps) {
  const t = useTranslations("admin.planForm");

  return (
    <>
      <div className="space-y-1">
        <label className="text-sm font-medium">{t("featuresJson")}</label>
        <Textarea
          value={form.features}
          onChange={(e) => setField("features", e.target.value)}
          rows={4}
          className={cn("resize-none font-mono text-xs", errors.features && "border-destructive")}
          spellCheck={false}
        />
        {errors.features && <p className="text-xs text-destructive">{errors.features}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">{t("limitsJson")}</label>
        <Textarea
          value={form.limits}
          onChange={(e) => setField("limits", e.target.value)}
          rows={3}
          className={cn("resize-none font-mono text-xs", errors.limits && "border-destructive")}
          spellCheck={false}
        />
        {errors.limits && <p className="text-xs text-destructive">{errors.limits}</p>}
      </div>
    </>
  );
}
