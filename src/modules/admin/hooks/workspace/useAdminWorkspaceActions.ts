"use client";

import {
  adminAddWorkspaceMemberAction,
  adminChangeWorkspaceMemberRoleAction,
  adminRemoveWorkspaceMemberAction,
  banWorkspaceAction,
  deleteWorkspaceAction,
  unbanWorkspaceAction,
} from "@modules/admin/admin.actions";
import type {
  AdminAddMemberInput,
  AdminChangeMemberRoleInput,
  AdminRemoveMemberInput,
} from "@modules/admin/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { createAdminMutation, extractError } from "../_shared/createAdminMutation";
import { adminQueryKeys } from "../_shared/queryKeys";

interface UseAdminWorkspaceActionsOptions {
  syncList?: () => void | Promise<void>;
}

export function useAdminWorkspaceActions(
  workspaceId: string,
  options?: UseAdminWorkspaceActionsOptions
) {
  const queryClient = useQueryClient();
  const t = useTranslations("admin.toasts");

  const workspaceDetailQ = { queryKey: adminQueryKeys.workspaceDetail(workspaceId) };
  const workspacesQ = { queryKey: adminQueryKeys.workspaces() };
  const auditQ = { queryKey: [...adminQueryKeys.all, "audit-logs"] as const };
  const sync = options?.syncList;

  const banMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (reason?: string) => banWorkspaceAction(workspaceId, reason),
      successMessage: t("workspaceBanned"),
      errorMessage: t("workspaceBanFailed"),
      toastId: "admin-ban-workspace",
      invalidate: [workspaceDetailQ, workspacesQ],
      sync,
    })
  );

  const unbanMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: () => unbanWorkspaceAction(workspaceId),
      successMessage: t("workspaceUnbanned"),
      errorMessage: t("workspaceUnbanFailed"),
      toastId: "admin-unban-workspace",
      invalidate: [workspaceDetailQ, workspacesQ],
      sync,
    })
  );

  const deleteMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (reason: string) => deleteWorkspaceAction(workspaceId, reason),
      successMessage: t("workspaceDeleted"),
      errorMessage: t("workspaceDeleteFailed"),
      toastId: "admin-delete-workspace",
      remove: [workspaceDetailQ],
      invalidate: [workspacesQ, auditQ],
      sync,
    })
  );

  return {
    ban: (reason?: string) => banMutation.mutateAsync(reason),
    unban: () => unbanMutation.mutateAsync(undefined),
    delete: (reason: string) => deleteMutation.mutateAsync(reason),
    loading: {
      ban: banMutation.isPending,
      unban: unbanMutation.isPending,
      delete: deleteMutation.isPending,
    },
    error: {
      ban: extractError(banMutation.error),
      unban: extractError(unbanMutation.error),
      delete: extractError(deleteMutation.error),
    },
  };
}

export function useAdminWorkspaceMemberMutations(workspaceId: string) {
  const queryClient = useQueryClient();
  const t = useTranslations("admin.toasts");

  const workspaceDetailQ = { queryKey: adminQueryKeys.workspaceDetail(workspaceId) };

  const addMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (input: Omit<AdminAddMemberInput, "workspaceId">) =>
        adminAddWorkspaceMemberAction({ workspaceId, ...input }),
      successMessage: t("memberAdded"),
      errorMessage: t("memberAddFailed"),
      toastId: "admin-add-member",
      invalidate: [workspaceDetailQ],
    })
  );

  const removeMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (input: Omit<AdminRemoveMemberInput, "workspaceId">) =>
        adminRemoveWorkspaceMemberAction({ workspaceId, ...input }),
      successMessage: t("memberRemoved"),
      errorMessage: t("memberRemoveFailed"),
      toastId: "admin-remove-member",
      invalidate: [workspaceDetailQ],
    })
  );

  const changeRoleMutation = useMutation(
    createAdminMutation(queryClient, {
      mutationFn: (input: Omit<AdminChangeMemberRoleInput, "workspaceId">) =>
        adminChangeWorkspaceMemberRoleAction({ workspaceId, ...input }),
      successMessage: t("memberRoleChanged"),
      errorMessage: t("memberRoleChangeFailed"),
      toastId: "admin-change-role",
      invalidate: [workspaceDetailQ],
    })
  );

  return {
    addMember: (input: Omit<AdminAddMemberInput, "workspaceId">) => addMutation.mutateAsync(input),
    removeMember: (input: Omit<AdminRemoveMemberInput, "workspaceId">) => removeMutation.mutateAsync(input),
    changeRole: (input: Omit<AdminChangeMemberRoleInput, "workspaceId">) => changeRoleMutation.mutateAsync(input),
    loading: {
      add: addMutation.isPending,
      remove: removeMutation.isPending,
      changeRole: changeRoleMutation.isPending,
    },
    error: {
      add: extractError(addMutation.error),
      remove: extractError(removeMutation.error),
      changeRole: extractError(changeRoleMutation.error),
    },
  };
}
