"use client";

import {
  banUserAction,
  deleteUserAction,
  hardDeleteUserAction,
  restoreUserAction,
  softDeleteUserAction,
  unbanUserAction,
} from "@modules/admin/admin.actions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { createAdminMutation, extractError } from "../_shared/createAdminMutation";
import { adminQueryKeys } from "../_shared/queryKeys";

interface UseAdminUserActionsOptions {
  syncList?: () => void | Promise<void>;
}

export function useAdminUserActions(userId: string, options?: UseAdminUserActionsOptions) {
  const queryClient = useQueryClient();
  const t = useTranslations("admin.toasts");

  const userDetailQ = { queryKey: adminQueryKeys.userDetail(userId) };
  const usersQ = { queryKey: adminQueryKeys.users() };
  const auditQ = { queryKey: [...adminQueryKeys.all, "audit-logs"] as const };

  const sync = options?.syncList;

  const banMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (reason?: string) => banUserAction(userId, reason),
      successMessage: t("userBanned"),
      errorMessage: t("userBanFailed"),
      toastId: "admin-ban-user",
      invalidate: [userDetailQ, usersQ],
      sync,
    })
  );

  const unbanMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: () => unbanUserAction(userId),
      successMessage: t("userUnbanned"),
      errorMessage: t("userUnbanFailed"),
      toastId: "admin-unban-user",
      invalidate: [userDetailQ, usersQ],
      sync,
    })
  );

  const deleteMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (reason: string) => deleteUserAction(userId, reason),
      successMessage: t("userDeleted"),
      errorMessage: t("userDeleteFailed"),
      toastId: "admin-delete-user",
      remove: [userDetailQ],
      invalidate: [usersQ, auditQ],
      sync,
    })
  );

  const softDeleteMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (reason: string) => softDeleteUserAction(userId, reason),
      successMessage: t("userSoftDeleted"),
      errorMessage: t("userSoftDeleteFailed"),
      toastId: "admin-soft-delete-user",
      invalidate: [userDetailQ, usersQ, auditQ],
      sync,
    })
  );

  const restoreMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (reason?: string) => restoreUserAction(userId, reason),
      successMessage: t("userRestored"),
      errorMessage: t("userRestoreFailed"),
      toastId: "admin-restore-user",
      invalidate: [userDetailQ, usersQ, auditQ],
      sync,
    })
  );

  const hardDeleteMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (reason: string) => hardDeleteUserAction(userId, reason),
      successMessage: t("userHardDeleted"),
      errorMessage: t("userHardDeleteFailed"),
      toastId: "admin-hard-delete-user",
      remove: [userDetailQ],
      invalidate: [usersQ, auditQ],
      sync,
    })
  );

  return {
    ban: (reason?: string) => banMutation.mutateAsync(reason),
    unban: () => unbanMutation.mutateAsync(undefined),
    delete: (reason: string) => deleteMutation.mutateAsync(reason),
    softDelete: (reason: string) => softDeleteMutation.mutateAsync(reason),
    restore: (reason?: string) => restoreMutation.mutateAsync(reason),
    hardDelete: (reason: string) => hardDeleteMutation.mutateAsync(reason),
    loading: {
      ban: banMutation.isPending,
      unban: unbanMutation.isPending,
      delete: deleteMutation.isPending,
      softDelete: softDeleteMutation.isPending,
      restore: restoreMutation.isPending,
      hardDelete: hardDeleteMutation.isPending,
    },
    error: {
      ban: extractError(banMutation.error),
      unban: extractError(unbanMutation.error),
      delete: extractError(deleteMutation.error),
      softDelete: extractError(softDeleteMutation.error),
      restore: extractError(restoreMutation.error),
      hardDelete: extractError(hardDeleteMutation.error),
    },
  };
}
