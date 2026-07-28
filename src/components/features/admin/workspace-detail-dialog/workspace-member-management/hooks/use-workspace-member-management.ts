"use client";

import { useState } from "react";

import type {
  DialogState,
  MemberRole,
} from "@components/features/admin/workspace-detail-dialog/workspace-member-management/types";
import { NonOwnerRole } from "@lib/rbac/types";
import { useAdminWorkspaceMemberMutations } from "@modules/admin/hooks/useAdmin";
import type { AdminWorkspaceMember } from "@modules/admin/types";

export function useWorkspaceMemberManagement(workspaceId: string) {
  const mutations = useAdminWorkspaceMemberMutations(workspaceId);
  const [dialog, setDialog] = useState<DialogState>({ type: "idle" });

  function openAdd() {
    setDialog({ type: "add" });
  }

  function openRemove(member: AdminWorkspaceMember) {
    setDialog({ type: "remove", member });
  }

  function openRoleChange(member: AdminWorkspaceMember, newRole: MemberRole) {
    setDialog({ type: "changeRole", member, newRole });
  }

  function closeDialog() {
    setDialog({ type: "idle" });
  }

  async function handleAdd(userId: string, role: NonOwnerRole, reason?: string) {
    await mutations.addMember({ userId, role, reason });
    closeDialog();
  }

  async function handleRemove(reason?: string) {
    if (dialog.type !== "remove") return;
    await mutations.removeMember({ membershipId: dialog.member.id, reason });
    closeDialog();
  }

  async function handleRoleChange(reason?: string) {
    if (dialog.type !== "changeRole") return;
    await mutations.changeRole({ membershipId: dialog.member.id, role: dialog.newRole, reason });
    closeDialog();
  }

  return {
    dialog,
    mutations,
    openAdd,
    openRemove,
    openRoleChange,
    closeDialog,
    handleAdd,
    handleRemove,
    handleRoleChange,
  };
}
