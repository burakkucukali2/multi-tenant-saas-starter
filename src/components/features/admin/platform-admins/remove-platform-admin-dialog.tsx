"use client";

import { PlatformAdminPreviewCard } from "@components/features/admin/platform-admins/platform-admin-preview-card";
import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";
import type { PlatformAdminRow } from "@modules/platform-admins/types";
import { useTranslations } from "next-intl";

interface RemovePlatformAdminDialogProps {
  admin: PlatformAdminRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isPending: boolean;
  onConfirm: () => Promise<void>;
}

export function RemovePlatformAdminDialog({
  admin,
  open,
  onOpenChange,
  isPending,
  onConfirm,
}: RemovePlatformAdminDialogProps) {
  const t = useTranslations("admin.platformAdmins.removeDialog");
  const tConfirm = useTranslations("admin.confirmDialog");

  async function handleConfirm() {
    if (isPending) return;
    await onConfirm();
    onOpenChange(false);
  }

  function handleOpenChange(val: boolean) {
    if (!isPending) onOpenChange(val);
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={t("title")}
      description={t("description")}
      cancelLabel={tConfirm("cancel")}
      actions={
        <Button variant="destructive" onClick={handleConfirm} disabled={isPending}>
          {isPending ? t("removing") : t("confirm")}
        </Button>
      }
    >
      <PlatformAdminPreviewCard admin={admin} />
    </CommonDialog>
  );
}
