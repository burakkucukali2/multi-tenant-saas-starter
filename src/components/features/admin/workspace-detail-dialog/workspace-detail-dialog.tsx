"use client";

import { LoadingState } from "@components/features/admin/user-detail-dialog/loading-state";
import { WorkspaceActions } from "@components/features/admin/workspace-detail-dialog/workspace-actions";
import { WorkspaceHeaderCard } from "@components/features/admin/workspace-detail-dialog/workspace-header-card";
import { WorkspaceMemberManagement } from "@components/features/admin/workspace-detail-dialog/workspace-member-management";
import { WorkspacePendingInvites } from "@components/features/admin/workspace-detail-dialog/workspace-pending-invites";
import { WorkspaceSubscriptionSection } from "@components/features/admin/workspace-detail-dialog/workspace-subscription-section";
import { CommonDialog } from "@components/shared/common-dialog";
import type { AdminWorkspaceDetail } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface WorkspaceDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: AdminWorkspaceDetail | null;
  loading: boolean;
  syncList?: () => void | Promise<void>;
}

export function WorkspaceDetailDialog({
  open,
  onOpenChange,
  detail,
  loading,
  syncList,
}: WorkspaceDetailDialogProps) {
  const t = useTranslations("admin.workspaceDetailDialog");

  function handleActionComplete() {
    onOpenChange(false);
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      size="2xl"
      showCancelButton={false}
    >
      {loading && <LoadingState />}

      {!loading && detail && (
        <div className="space-y-4">
          <WorkspaceHeaderCard workspace={detail.workspace} />
          <WorkspaceSubscriptionSection subscription={detail.subscription} />
          <WorkspaceMemberManagement workspaceId={detail.workspace.id} members={detail.members} />
          <WorkspacePendingInvites invites={detail.invites} />
          <WorkspaceActions
            workspace={detail.workspace}
            syncList={syncList}
            onActionComplete={handleActionComplete}
          />
        </div>
      )}
    </CommonDialog>
  );
}
