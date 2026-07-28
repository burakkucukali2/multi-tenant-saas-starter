"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ConfirmDestructiveDialog } from "@components/shared/confirm-destructive-dialog";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";

interface DeleteWorkspaceDialogProps {
  workspaceName: string;
  loading: boolean;
  onDelete: () => Promise<void>;
}

export function DeleteWorkspaceDialog({
  workspaceName,
  loading,
  onDelete,
}: DeleteWorkspaceDialogProps) {
  const t = useTranslations("settings.danger");
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const canDelete = confirmation === workspaceName;

  function handleOpenChange(v: boolean) {
    setOpen(v);
    if (!v) setConfirmation("");
  }

  return (
    <ConfirmDestructiveDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={t("deleteWorkspace")}
      description={
        <>
          {t.rich("deleteWorkspaceDescription", {
            workspaceName,
            strong: (chunks) => <strong>{chunks}</strong>,
          })}
        </>
      }
      confirmLabel={t("deleteConfirmLabel")}
      pendingLabel={t("deleteConfirmPending")}
      isPending={loading}
      disabled={!canDelete}
      onConfirm={onDelete}
      trigger={
        <Button variant="destructive" size="sm">
          {t("deleteWorkspace")}
        </Button>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {t.rich("deleteConfirmHint", {
            workspaceName,
            code: (chunks) => (
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                {chunks}
              </span>
            ),
          })}
        </p>
        <Input
          value={confirmation}
          onChange={e => setConfirmation(e.target.value)}
          placeholder={workspaceName}
          disabled={loading}
          autoComplete="off"
        />
      </div>
    </ConfirmDestructiveDialog>
  );
}
