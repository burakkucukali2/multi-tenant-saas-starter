"use client";

import { useEffect, useState } from "react";

import {
  PlanFormActiveToggle,
  PlanFormBasicFields,
  PlanFormBillingFields,
  PlanFormDescriptionField,
  PlanFormI18nFields,
  PlanFormJsonFields,
  PlanFormPriceFields,
  PlanFormStripeFields,
} from "@components/features/admin/plan-form-dialog/plan-form-fields";
import { CommonDialog } from "@components/shared/common-dialog";
import { FormActions } from "@components/ui/form-actions";
import { buildPlanFormOutputSchema } from "@modules/admin/schema/plan.schema";
import type { PlanFormErrors } from "@modules/admin/schema/plan.schema";
import type { AdminPlan, AdminPlanInput, ProjectLocale } from "@modules/admin/types";
import { useTranslations } from "next-intl";

import { toast } from "@lib/toast";

import { DEFAULT_FORM } from "./config";
import { planToForm } from "./utils";
import type { FormState } from "./utils";

interface PlanFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan?: AdminPlan | null;
  onSubmit: (input: AdminPlanInput) => Promise<void>;
  initialLocales?: ProjectLocale[];
}

export function PlanFormDialog({
  open,
  onOpenChange,
  plan,
  onSubmit,
  initialLocales,
}: PlanFormDialogProps) {
  const t = useTranslations("admin.plans.formDialog");
  const tValidation = useTranslations("admin.plans.formDialog.validation");
  const tCommonValidation = useTranslations("common.validation");
  const isEditing = !!plan;
  const [form, setForm] = useState<FormState>({ ...DEFAULT_FORM });
  const [errors, setErrors] = useState<PlanFormErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(plan ? planToForm(plan) : { ...DEFAULT_FORM });
      setErrors({});
    }
  }, [open, plan]);

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
  }

  async function handleSubmit() {
    const planFormOutputSchema = buildPlanFormOutputSchema(
      {
        nameRequired: tValidation("nameRequired"),
        currencyRequired: tValidation("currencyRequired"),
        priceAmountInvalid: tValidation("priceAmountInvalid"),
        featuresRequired: tValidation("featuresRequired"),
        limitsRequired: tValidation("limitsRequired"),
      },
      {
        slugRequired: tCommonValidation("slugRequired"),
        slugInvalid: tCommonValidation("slugInvalid"),
        jsonInvalid: tCommonValidation("jsonInvalid"),
      }
    );
    const result = planFormOutputSchema.safeParse(form);
    if (!result.success) {
      const nextErrors: PlanFormErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof PlanFormErrors;
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await onSubmit(result.data);
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.", {
        id: "plan-form-submit",
      });
    } finally {
      setLoading(false);
    }
  }

  function handleOpenChange(val: boolean) {
    if (!loading) onOpenChange(val);
  }

  const fieldProps = { form, errors, setField };

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={isEditing ? t("titleEdit") : t("titleAdd")}
      size="xl"
      scrollable
      showCancelButton={false}
      actions={
        <FormActions
          loading={loading}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          cancelText={t("cancel")}
          submitText={isEditing ? t("saveChanges") : t("createPlan")}
          loadingText={t("saving")}
        />
      }
    >
      <div className="space-y-4 py-1">
        <PlanFormBasicFields {...fieldProps} />
        <PlanFormDescriptionField form={form} setField={setField} />
        <PlanFormJsonFields {...fieldProps} />
        <PlanFormI18nFields {...fieldProps} initialLocales={initialLocales} />
        <PlanFormBillingFields form={form} setField={setField} />
        <PlanFormPriceFields {...fieldProps} />
        <PlanFormStripeFields form={form} setField={setField} />
        <PlanFormActiveToggle form={form} setField={setField} />
      </div>
    </CommonDialog>
  );
}
