"use client";

import {
  LoadingState,
  UserActions,
  UserProfileCard,
  WorkspaceList,
} from "@components/features/admin/user-detail-dialog";
import { CommonDialog } from "@components/shared/common-dialog";
import type { AdminUserDetail } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface UserDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: AdminUserDetail | null;
  loading: boolean;
  error?: string | null;
  syncList?: () => void | Promise<void>;
}

export function UserDetailDialog({
  open,
  onOpenChange,
  detail,
  loading,
  error,
  syncList,
}: UserDetailDialogProps) {
  const t = useTranslations("admin.userDetailDialog");

  function handleActionComplete() {
    onOpenChange(false);
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      size="lg"
      showCancelButton={false}
    >
      {loading && <LoadingState />}

      {!loading && (error || detail === null) && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {error ?? t("notFound")}
        </p>
      )}

      {!loading && !error && detail && (
        <div className="space-y-4">
          <UserProfileCard profile={detail.profile} isAdmin={detail.is_admin} />
          <WorkspaceList workspaces={detail.workspaces} />
          <UserActions
            profile={detail.profile}
            isPlatformAdmin={detail.is_admin}
            syncList={syncList}
            onActionComplete={handleActionComplete}
          />
        </div>
      )}
    </CommonDialog>
  );
}
