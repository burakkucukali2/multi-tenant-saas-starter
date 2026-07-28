"use client";

import { useState } from "react";

import { AdminConfirmDialog } from "@components/features/admin/admin-confirm-dialog";
import { useAdminCapabilities } from "@components/layout/admin/admin-capabilities-provider";
import { Button } from "@components/ui/button";
import { useAdminWorkspaceActions } from "@modules/admin/hooks/useAdmin";
import type { AdminWorkspaceDetail } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface WorkspaceActionsProps {
  workspace: AdminWorkspaceDetail["workspace"];
  syncList?: () => void | Promise<void>;
  onActionComplete: () => void;
}

export function WorkspaceActions({ workspace, syncList, onActionComplete }: WorkspaceActionsProps) {
  const t = useTranslations("admin.workspaceDetailDialog");
  const capabilities = useAdminCapabilities();
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const actions = useAdminWorkspaceActions(workspace.id, { syncList });

  const canBan = capabilities.banWorkspaces;
  const canDelete = capabilities.deleteWorkspaces;

  async function handleBan(reason?: string) {
    await actions.ban(reason);
    onActionComplete();
  }

  async function handleUnban() {
    await actions.unban();
    onActionComplete();
  }

  async function handleDelete(reason?: string) {
    await actions.delete(reason ?? "");
    onActionComplete();
  }

  if (!canBan && !canDelete) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("adminActionsTitle")}
        </p>
        <p className="text-xs text-muted-foreground">{t("readOnlyNote")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {t("adminActionsTitle")}
      </p>

      <div className="flex flex-wrap gap-2">
        {canBan &&
          (workspace.is_banned ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleUnban}
              disabled={actions.loading.unban}
            >
              {actions.loading.unban ? t("actions.unbanning") : t("actions.unbanWorkspace")}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setBanDialogOpen(true)}
              disabled={actions.loading.ban}
            >
              {t("actions.banWorkspace")}
            </Button>
          ))}

        {canDelete && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            disabled={actions.loading.delete}
          >
            {t("actions.deleteWorkspace")}
          </Button>
        )}
      </div>

      {workspace.is_banned && workspace.ban_reason && (
        <p className="text-xs text-muted-foreground">
          {t("banReason", { reason: workspace.ban_reason })}
        </p>
      )}

      {canBan && (
        <AdminConfirmDialog
          open={banDialogOpen}
          onOpenChange={setBanDialogOpen}
          title={t("actions.banConfirmTitle")}
          description={t("actions.banConfirmDescription", { name: workspace.name })}
          confirmLabel={t("actions.banConfirmLabel")}
          reasonPlaceholder={t("actions.banReasonPlaceholder")}
          onConfirm={handleBan}
        />
      )}

      {canDelete && (
        <AdminConfirmDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          title={t("actions.deleteConfirmTitle")}
          description={t("actions.deleteConfirmDescription", { name: workspace.name })}
          confirmLabel={t("actions.deleteConfirmLabel")}
          confirmVariant="destructive"
          requireReason
          reasonPlaceholder={t("actions.deleteReasonPlaceholder")}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
