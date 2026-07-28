"use client";

import { toast } from "@lib/toast";
import {
  createPlanAction,
  deletePlanAction,
  updatePlanAction,
} from "@modules/admin/admin.actions";
import type { AdminPlan, AdminPlanInput } from "@modules/admin/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { adminQueryKeys } from "../_shared/queryKeys";

export function useAdminPlanMutations() {
  const queryClient = useQueryClient();
  const t = useTranslations("admin.toasts");
  const plansKey = adminQueryKeys.plans();

  const createMutation = useMutation({
    mutationFn: (input: AdminPlanInput) => createPlanAction(input),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: plansKey });
      return { previous: queryClient.getQueryData<AdminPlan[]>(plansKey) };
    },
    onSuccess: created => {
      queryClient.setQueryData<AdminPlan[]>(plansKey, old => [...(old ?? []), created]);
      toast.success(t("planCreated"), { id: "admin-create-plan" });
    },
    onError: (err: Error, _input, context) => {
      if (context?.previous) queryClient.setQueryData(plansKey, context.previous);
      toast.error(err.message || t("planCreateFailed"), { id: "admin-create-plan" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ planId, input }: { planId: string; input: Partial<AdminPlanInput> }) =>
      updatePlanAction(planId, input),
    onMutate: async ({ planId, input }) => {
      await queryClient.cancelQueries({ queryKey: plansKey });
      const previous = queryClient.getQueryData<AdminPlan[]>(plansKey);
      queryClient.setQueryData<AdminPlan[]>(plansKey, old =>
        (old ?? []).map(p => (p.id === planId ? { ...p, ...input } : p))
      );
      return { previous };
    },
    onSuccess: updated => {
      queryClient.setQueryData<AdminPlan[]>(plansKey, old =>
        (old ?? []).map(p => (p.id === updated.id ? updated : p))
      );
      toast.success(t("planUpdated"), { id: "admin-update-plan" });
    },
    onError: (err: Error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(plansKey, context.previous);
      toast.error(err.message || t("planUpdateFailed"), { id: "admin-update-plan" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (planId: string) => deletePlanAction(planId),
    onMutate: async planId => {
      await queryClient.cancelQueries({ queryKey: plansKey });
      const previous = queryClient.getQueryData<AdminPlan[]>(plansKey);
      queryClient.setQueryData<AdminPlan[]>(plansKey, old =>
        (old ?? []).filter(p => p.id !== planId)
      );
      return { previous };
    },
    onSuccess: () => {
      toast.success(t("planDeleted"), { id: "admin-delete-plan" });
    },
    onError: (err: Error, _planId, context) => {
      if (context?.previous) queryClient.setQueryData(plansKey, context.previous);
      toast.error(err.message || t("planDeleteFailed"), { id: "admin-delete-plan" });
    },
  });

  return {
    create: (input: AdminPlanInput) => createMutation.mutateAsync(input),
    update: (planId: string, input: Partial<AdminPlanInput>) =>
      updateMutation.mutateAsync({ planId, input }),
    delete: (planId: string) => deleteMutation.mutateAsync(planId),
    isPending: {
      create: createMutation.isPending,
      update: updateMutation.isPending,
      delete: deleteMutation.isPending,
    },
    error: {
      create: createMutation.error?.message ?? null,
      update: updateMutation.error?.message ?? null,
      delete: deleteMutation.error?.message ?? null,
    },
  };
}
