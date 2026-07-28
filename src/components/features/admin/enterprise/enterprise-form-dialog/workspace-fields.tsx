import { useFormContext } from "react-hook-form";
import { Input } from "@components/ui/input";
import { Label } from "@components/ui/label";
import { useTranslations } from "next-intl";
import type { EnterpriseFormValues } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.schema";

export function WorkspaceFields() {
  const t = useTranslations("admin.enterprise");
  const { register } = useFormContext<EnterpriseFormValues>();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Label>{t("form.workspaceId")}</Label>
        <Input
          {...register("workspaceId")}
          placeholder="uuid"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Subscription ID</Label>
        <Input
          {...register("subscriptionId")}
          placeholder="uuid"
        />
      </div>
    </>
  );
}
