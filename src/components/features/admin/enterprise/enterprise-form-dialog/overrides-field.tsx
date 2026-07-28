import { useFormContext } from "react-hook-form";
import { Textarea } from "@components/ui/textarea";
import { Label } from "@components/ui/label";
import { useTranslations } from "next-intl";
import type { EnterpriseFormValues } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.schema";
import { DEFAULT_OVERRIDES_JSON } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.constants";

export function OverridesField() {
  const t = useTranslations("admin.enterprise");
  const { register, formState: { errors } } = useFormContext<EnterpriseFormValues>();

  return (
    <div className="flex flex-col gap-1.5">
      <Label>{t("form.entitlementOverrides")}</Label>
      <Textarea
        {...register("overridesRaw")}
        rows={6}
        className="font-mono text-xs"
        placeholder={DEFAULT_OVERRIDES_JSON}
      />
      {errors.overridesRaw && (
        <p className="text-xs text-destructive">{errors.overridesRaw.message}</p>
      )}
    </div>
  );
}
