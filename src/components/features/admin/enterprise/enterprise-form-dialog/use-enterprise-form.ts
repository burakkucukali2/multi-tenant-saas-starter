import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

import {
  buildEnterpriseFormSchema,
  type EnterpriseFormValues,
} from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.schema";
import { getDefaultValues, buildPayload } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.utils";
import type { EnterpriseFormDialogProps } from "@components/features/admin/enterprise/enterprise-form-dialog/enterprise-form.types";

export function useEnterpriseForm({
  editing,
  open,
  onOpenChange,
  enterprisePlanProductId,
  onAssign,
  onUpdate,
}: EnterpriseFormDialogProps) {
  const t = useTranslations("admin.enterprise");
  const tForm = useTranslations("admin.enterprise.form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enterpriseFormSchema = buildEnterpriseFormSchema({
    currencyRequired: tForm("validation.currencyRequired"),
    overridesInvalidJson: tForm("invalidJson"),
  });

  const form = useForm<EnterpriseFormValues>({
    resolver: zodResolver(enterpriseFormSchema),
    defaultValues: getDefaultValues(editing),
  });

  useEffect(() => {
    if (open) {
      form.reset(getDefaultValues(editing));
      setError(null);
    }
  }, [open, editing, form]);

  const onSubmit = async (values: EnterpriseFormValues) => {
    setLoading(true);
    setError(null);
    try {
      const payload = buildPayload(values, enterprisePlanProductId);
      
      if (editing) {
        await onUpdate({
          enterpriseId: editing.id,
          ...payload,
        });
      } else {
        await onAssign({
          workspaceId: values.workspaceId || "",
          subscriptionId: values.subscriptionId || "",
          ...payload,
        });
      }
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("toasts.error"));
    } finally {
      setLoading(false);
    }
  };

  const isEdit = !!editing;
  const title = isEdit ? t("edit") : t("assign");

  return {
    form,
    loading,
    error,
    isEdit,
    title,
    onSubmit: form.handleSubmit(onSubmit),
    t,
  };
}
