import { useFormContext } from "react-hook-form";
import { Input } from "@components/ui/input";
import { Label } from "@components/ui/label";
import { useTranslations } from "next-intl";
import type { EnterpriseFormValues } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.schema";

export function PricingFields() {
  const t = useTranslations("admin.enterprise");
  const { register, formState: { errors } } = useFormContext<EnterpriseFormValues>();

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label>{t("form.customPriceMonthly")}</Label>
          <Input
            type="number"
            {...register("customPriceMonthly")}
            placeholder="250000"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>{t("form.customPriceYearly")}</Label>
          <Input
            type="number"
            {...register("customPriceYearly")}
            placeholder="2400000"
          />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>{t("form.currency")}</Label>
        <Input
          {...register("currency")}
          placeholder="usd"
          maxLength={3}
        />
        {errors.currency && (
          <p className="text-xs text-destructive">{errors.currency.message}</p>
        )}
      </div>
    </>
  );
}
