"use client";

import { CommonDialog } from "@components/shared/common-dialog";
import { FormActions } from "@components/ui/form-actions";
import { toast } from "@lib/toast";
import type {
  AdminPromoCode,
  AdminPromoCodeInput,
  AdminPromoCodeUpdateInput,
} from "@modules/admin/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { FormProvider, useForm } from "react-hook-form";

import { PROMO_CODE_DEFAULTS } from "./constants";
import { PromoCodeForm } from "./promo-code-form";
import {
  buildPromoCodeSchema,
  type PromoCodeFormValues,
} from "@modules/admin/schema/promo-code.schema";

interface CreateMode {
  mode?: "create";
  promo?: undefined;
  onSubmit: (input: AdminPromoCodeInput) => Promise<void>;
}

interface EditMode {
  mode: "edit";
  promo: AdminPromoCode;
  onSubmit: (input: AdminPromoCodeUpdateInput) => Promise<void>;
}

type PromoCodeFormDialogProps = (CreateMode | EditMode) & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function promoToFormValues(promo: AdminPromoCode): PromoCodeFormValues {
  return {
    code: promo.code,
    discount_type: promo.discount_type,
    discount_value: promo.discount_value,
    max_redemptions: promo.max_redemptions,
    expires_at: promo.expires_at,
    referral_owner_user_id: promo.referral_owner_user_id ?? "",
  };
}

export function PromoCodeFormDialog(props: PromoCodeFormDialogProps) {
  const t = useTranslations("admin.promoCodes.formDialog");
  const tValidation = useTranslations("admin.promoCodes.formDialog.validation");
  const { open, onOpenChange } = props;
  const isEdit = props.mode === "edit";

  const defaultValues = isEdit ? promoToFormValues(props.promo) : PROMO_CODE_DEFAULTS;

  const promoCodeSchema = buildPromoCodeSchema({
    codeRequired: tValidation("codeRequired"),
    codeFormat: tValidation("codeFormat"),
    discountValueInvalid: tValidation("discountValueInvalid"),
    discountValueGt0: tValidation("discountValueGt0"),
    maxRedemptionsGt0: tValidation("maxRedemptionsGt0"),
    percentageMax100: tValidation("percentageMax100"),
  });

  const methods = useForm<PromoCodeFormValues>({
    resolver: zodResolver(promoCodeSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = methods;

  function handleOpenChange(val: boolean) {
    if (isSubmitting) return;
    if (!val) {
      reset(isEdit ? promoToFormValues(props.promo) : PROMO_CODE_DEFAULTS);
    }
    onOpenChange(val);
  }

  async function onValid(values: PromoCodeFormValues) {
    try {
      if (isEdit) {
        const updateInput: AdminPromoCodeUpdateInput = {
          max_redemptions: values.max_redemptions,
          expires_at: values.expires_at,
          referral_owner_user_id: values.referral_owner_user_id?.trim() || null,
        };
        await (props as EditMode).onSubmit(updateInput);
      } else {
        await (props as CreateMode).onSubmit(values as AdminPromoCodeInput);
      }
      onOpenChange(false);
      reset(PROMO_CODE_DEFAULTS);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.", { id: "promo-form-submit" });
    }
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={isEdit ? t("titleEdit") : t("titleCreate")}
      description={isEdit ? t("editDescription") : undefined}
      size="md"
      cancelLabel={t("cancel")}
      actions={
        <FormActions
          loading={isSubmitting}
          onSubmit={handleSubmit(onValid)}
          onCancel={() => onOpenChange(false)}
          submitText={isEdit ? t("saveChanges") : t("createCode")}
          loadingText={isEdit ? t("saving") : t("creating")}
        />
      }
    >
      <FormProvider {...methods}>
        <PromoCodeForm readOnly={isEdit} />
      </FormProvider>
    </CommonDialog>
  );
}
