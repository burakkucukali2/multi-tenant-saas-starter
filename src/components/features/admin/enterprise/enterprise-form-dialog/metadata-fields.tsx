import { useFormContext } from "react-hook-form";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import { Label } from "@components/ui/label";
import { useTranslations } from "next-intl";
import type { EnterpriseFormValues } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.schema";

export function MetadataFields() {
  const t = useTranslations("admin.enterprise");
  const { register } = useFormContext<EnterpriseFormValues>();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Label>{t("form.contractNotes")}</Label>
        <Textarea
          {...register("contractNotes")}
          rows={3}
          placeholder="Internal notes about contract terms…"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t("form.reason")}</Label>
        <Input
          {...register("reason")}
          placeholder="Optional audit reason"
        />
      </div>
    </>
  );
}
