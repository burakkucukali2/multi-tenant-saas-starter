"use client";

import type { FormState } from "@components/features/admin/plan-form-dialog/utils";
import { Textarea } from "@components/ui/textarea";
import { useTranslations } from "next-intl";

interface FieldProps {
  form: FormState;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
}

export function PlanFormDescriptionField({ form, setField }: FieldProps) {
  const t = useTranslations("admin.planForm");
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">
        {t("description")}
        <span className="font-normal text-muted-foreground">{t("descriptionOptional")}</span>
      </label>
      <Textarea
        value={form.description}
        onChange={e => setField("description", e.target.value)}
        placeholder="For growing teams that need more power."
        rows={2}
        className="resize-none"
      />
    </div>
  );
}
