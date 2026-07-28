"use client";

import { toast } from "@lib/toast";
import {
  createPromoCodeAction,
  deactivatePromoCodeAction,
  deleteAdminPromoCodeAction,
  reactivatePromoCodeAction,
  updatePromoCodeAction,
} from "@modules/admin/admin.actions";
import type { AdminPromoCodeInput, AdminPromoCodeListResult, AdminPromoCodeUpdateInput } from "@modules/admin/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { createAdminMutation, extractError } from "../_shared/createAdminMutation";
import { optimisticPromoCodePatch, syncPromoCodeFromServer } from "../_shared/optimisticHelpers";
import { promoQueryKeys } from "../_shared/queryKeys";

export function useAdminPromoCodeMutations() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin.toasts");

  const createMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (input: AdminPromoCodeInput) => createPromoCodeAction(input),
      successMessage: t("promoCreated"),
      errorMessage: t("promoCreateFailed"),
      toastId: "admin-create-promo",
      invalidate: [{ queryKey: promoQueryKeys.all }],
    })
  );

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => deactivatePromoCodeAction(id),
    onMutate: async id => {
      optimisticPromoCodePatch(queryClient, id, { is_active: false });
    },
    onSuccess: (updated, id) => {
      syncPromoCodeFromServer(queryClient, id, updated);
    },
    onError: (err: Error) => {
      queryClient.invalidateQueries({ queryKey: promoQueryKeys.all });
      toast.error(err.message || t("promoDeactivateFailed"), { id: "admin-deactivate-promo" });
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: (id: string) => reactivatePromoCodeAction(id),
    onMutate: async id => {
      optimisticPromoCodePatch(queryClient, id, { is_active: true });
    },
    onSuccess: (updated, id) => {
      syncPromoCodeFromServer(queryClient, id, updated);
    },
    onError: (err: Error) => {
      queryClient.invalidateQueries({ queryKey: promoQueryKeys.all });
      toast.error(err.message || t("promoReactivateFailed"), { id: "admin-reactivate-promo" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteAdminPromoCodeAction(id),
    onMutate: async id => {
      await queryClient.cancelQueries({ queryKey: promoQueryKeys.all });
      queryClient
        .getQueriesData<AdminPromoCodeListResult>({ queryKey: promoQueryKeys.all })
        .forEach(([key, data]) => {
          if (!data) return;
          queryClient.setQueryData<AdminPromoCodeListResult>(key, {
            ...data,
            total: data.total - 1,
            promoCodes: data.promoCodes.filter(p => p.id !== id),
          });
        });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: promoQueryKeys.all });
      toast.success(t("promoDeleted"), { id: "admin-delete-promo" });
    },
    onError: async (err: Error) => {
      await queryClient.invalidateQueries({ queryKey: promoQueryKeys.all });
      toast.error(err.message || t("promoDeleteFailed"), { id: "admin-delete-promo" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: AdminPromoCodeUpdateInput }) =>
      updatePromoCodeAction(id, input),
    onSuccess: (updated, { id }) => {
      syncPromoCodeFromServer(queryClient, id, updated);
      toast.success(t("promoUpdated"), { id: "admin-update-promo" });
    },
    onError: (err: Error) => {
      queryClient.invalidateQueries({ queryKey: promoQueryKeys.all });
      toast.error(err.message || t("promoUpdateFailed"), { id: "admin-update-promo" });
    },
  });

  return {
    create: (input: AdminPromoCodeInput) => createMutation.mutateAsync(input),
    update: (id: string, input: AdminPromoCodeUpdateInput) =>
      updateMutation.mutateAsync({ id, input }),
    deactivate: (id: string) => deactivateMutation.mutateAsync(id),
    reactivate: (id: string) => reactivateMutation.mutateAsync(id),
    delete: (id: string) => deleteMutation.mutateAsync(id),
    isPending: {
      create: createMutation.isPending,
      update: updateMutation.isPending,
      deactivate: deactivateMutation.isPending,
      reactivate: reactivateMutation.isPending,
      delete: deleteMutation.isPending,
    },
    error: {
      create: extractError(createMutation.error),
      update: extractError(updateMutation.error),
      deactivate: extractError(deactivateMutation.error),
      reactivate: extractError(reactivateMutation.error),
      delete: extractError(deleteMutation.error),
    },
  };
}
