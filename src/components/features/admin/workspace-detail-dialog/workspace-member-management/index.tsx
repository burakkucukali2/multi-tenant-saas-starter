"use client";

import { AdminConfirmDialog } from "@components/features/admin/admin-confirm-dialog";
import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { AddMemberDialog } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/add-member-dialog";
import { useWorkspaceMemberManagement } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/hooks/use-workspace-member-management";
import { MemberList } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/member-list";
import { MemberListHeader } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/member-list-header";
import type { AdminWorkspaceMember } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface WorkspaceMemberManagementProps {
  workspaceId: string;
  members: AdminWorkspaceMember[];
}

export function WorkspaceMemberManagement({
  workspaceId,
  members,
}: WorkspaceMemberManagementProps) {
  const t = useTranslations("admin.workspaceDetailDialog");
  const capabilities = useAdminCapabilities();
  const canManageMembers = capabilities.manageWorkspaceMembers;
  const {
    dialog,
    mutations,
    openAdd,
    openRemove,
    openRoleChange,
    closeDialog,
    handleAdd,
    handleRemove,
    handleRoleChange,
  } = useWorkspaceMemberManagement(workspaceId);

  if (!canManageMembers) {
    return (
      <div>
        <MemberListHeader count={members.length} />
        <MemberList members={members} readOnly />
      </div>
    );
  }

  return (
    <div>
      <MemberListHeader count={members.length} onAdd={openAdd} isAdding={mutations.loading.add} />

      <MemberList
        members={members}
        onRemove={openRemove}
        onRoleChange={openRoleChange}
        isChangingRole={mutations.loading.changeRole}
        allowOwnerRole={capabilities.transferOwnership}
      />

      <AddMemberDialog
        open={dialog.type === "add"}
        onOpenChange={open => !open && closeDialog()}
        onAdd={handleAdd}
        loading={mutations.loading.add}
        error={mutations.error.add}
      />

      <AdminConfirmDialog
        open={dialog.type === "remove"}
        onOpenChange={open => !open && closeDialog()}
        title={t("addMember.removeConfirmTitle")}
        description={
          dialog.type === "remove"
            ? t("addMember.removeConfirmDescription", {
                name: dialog.member.full_name ?? dialog.member.email ?? "",
              })
            : ""
        }
        confirmLabel={t("addMember.removeConfirmLabel")}
        confirmVariant="destructive"
        reasonPlaceholder={t("addMember.removalReasonPlaceholder")}
        onConfirm={handleRemove}
      />

      <AdminConfirmDialog
        open={dialog.type === "changeRole"}
        onOpenChange={open => !open && closeDialog()}
        title={t("addMember.roleChangeConfirmTitle")}
        description={
          dialog.type === "changeRole"
            ? t("addMember.roleChangeConfirmDescription", {
                name: dialog.member.full_name ?? dialog.member.email,
                role: dialog.newRole,
              })
            : ""
        }
        confirmLabel={t("addMember.roleChangeConfirmLabel")}
        confirmVariant="default"
        reasonPlaceholder={t("addMember.roleChangeReasonPlaceholder")}
        onConfirm={handleRoleChange}
      />
    </div>
  );
}
