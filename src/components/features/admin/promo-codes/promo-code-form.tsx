"use client";

import { DISCOUNT_TYPE_OPTIONS } from "@components/features/admin/promo-codes/constants";
import {
  datetimeLocalToIso,
  isoToDatetimeLocal,
} from "@components/features/admin/promo-codes/date.utils";
import { type PromoCodeFormValues } from "@modules/admin/schema/promo-code.schema";
import { FormField } from "@components/ui/form-field";
import { Input } from "@components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@components/ui/select";
import { useTranslations } from "next-intl";
import { Controller, useFormContext, useWatch } from "react-hook-form";

interface PromoCodeFormProps {
  readOnly?: boolean;
}

export function PromoCodeForm({ readOnly = false }: PromoCodeFormProps) {
  const t = useTranslations("admin.promoCodeForm");
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<PromoCodeFormValues>();

  const discountType = useWatch({ control, name: "discount_type" });

  return (
    <div className="space-y-4 py-1">
      <FormField id="code" label={t("code")} error={errors.code?.message}>
        <Input
          id="code"
          placeholder={t("codePlaceholder")}
          {...register("code")}
          disabled={readOnly}
          className={readOnly ? "opacity-60" : undefined}
        />
      </FormField>

      <div className="flex gap-3">
        <FormField label={t("discountType")} error={errors.discount_type?.message}>
          <Controller
            name="discount_type"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange} disabled={readOnly}>
                <SelectTrigger className={readOnly ? "opacity-60" : undefined}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DISCOUNT_TYPE_OPTIONS.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {t(`discountTypes.${opt.value}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </FormField>

        <FormField
          id="discount_value"
          label={discountType === "percentage" ? t("percentOff") : t("amountOff")}
          error={errors.discount_value?.message}
        >
          <Input
            id="discount_value"
            type="number"
            min={1}
            max={discountType === "percentage" ? 100 : undefined}
            {...register("discount_value", { valueAsNumber: true })}
            disabled={readOnly}
            className={readOnly ? "opacity-60" : undefined}
          />
        </FormField>
      </div>

      <FormField
        id="max_redemptions"
        label={t("maxRedemptionsOptional")}
        error={errors.max_redemptions?.message}
      >
        <Controller
          name="max_redemptions"
          control={control}
          render={({ field }) => (
            <Input
              id="max_redemptions"
              type="number"
              min={1}
              placeholder={t("maxRedemptionsPlaceholder")}
              value={field.value ?? ""}
              onChange={e => field.onChange(e.target.value ? Number(e.target.value) : null)}
            />
          )}
        />
      </FormField>

      <FormField id="expires_at" label={t("expiryDate")} error={errors.expires_at?.message}>
        <Controller
          name="expires_at"
          control={control}
          render={({ field }) => (
            <Input
              id="expires_at"
              type="datetime-local"
              value={isoToDatetimeLocal(field.value)}
              onChange={e => field.onChange(datetimeLocalToIso(e.target.value))}
            />
          )}
        />
      </FormField>

      <FormField
        id="referral_owner_user_id"
        label={t("referralOwner")}
        error={errors.referral_owner_user_id?.message}
      >
        <Input
          id="referral_owner_user_id"
          placeholder={t("referralOwnerPlaceholder")}
          {...register("referral_owner_user_id")}
        />
      </FormField>
    </div>
  );
}
