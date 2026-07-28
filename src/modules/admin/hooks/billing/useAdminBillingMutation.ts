"use client";

import { toast } from "@lib/toast";
import { updateAdminBillingSettingsAction } from "@modules/admin/admin.actions";
import type { AdminBillingSettings } from "@modules/admin/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { adminQueryKeys } from "../_shared/queryKeys";

export function useAdminBillingSettingsMutation() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin.toasts");
  const settingsKey = adminQueryKeys.billingSettings();

  const updateMutation = useMutation({
    mutationFn: (input: AdminBillingSettings) => updateAdminBillingSettingsAction(input),
    onMutate: async input => {
      await queryClient.cancelQueries({ queryKey: settingsKey });
      const previous = queryClient.getQueryData<AdminBillingSettings>(settingsKey);
      queryClient.setQueryData<AdminBillingSettings>(settingsKey, input);
      return { previous };
    },
    onSuccess: updated => {
      queryClient.setQueryData<AdminBillingSettings>(settingsKey, updated);
      toast.success(t("billingSettingsSaved"), { id: "admin-billing-settings" });
    },
    onError: (err: Error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(settingsKey, context.previous);
      toast.error(err.message || t("billingSettingsFailed"), { id: "admin-billing-settings" });
    },
  });

  return {
    update: (input: AdminBillingSettings) => updateMutation.mutateAsync(input),
    isPending: updateMutation.isPending,
    error: updateMutation.error?.message ?? null,
  };
}
