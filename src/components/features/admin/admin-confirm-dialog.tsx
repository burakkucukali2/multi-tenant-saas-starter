"use client";

import { useState } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";
import { Textarea } from "@components/ui/textarea";
import { useTranslations } from "next-intl";

interface AdminConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  confirmVariant?: "default" | "destructive";
  requireReason?: boolean;
  reasonPlaceholder?: string;
  onConfirm: (reason?: string) => Promise<void>;
}

export function AdminConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  confirmVariant = "destructive",
  requireReason = false,
  reasonPlaceholder,
  onConfirm,
}: AdminConfirmDialogProps) {
  const t = useTranslations("admin.confirmDialog");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    try {
      await onConfirm(reason.trim() || undefined);
      onOpenChange(false);
      setReason("");
    } finally {
      setLoading(false);
    }
  }

  function handleOpenChange(val: boolean) {
    if (!loading) {
      onOpenChange(val);
      if (!val) setReason("");
    }
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      size="md"
      cancelLabel={t("cancel")}
      actions={
        <Button
          variant={confirmVariant}
          onClick={handleConfirm}
          disabled={loading || (requireReason && !reason.trim())}
        >
          {loading ? t("processing") : confirmLabel}
        </Button>
      }
    >
      <Textarea
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder={reasonPlaceholder ?? t("reasonPlaceholder")}
        rows={3}
        className="resize-none"
      />

      {requireReason && !reason.trim() && (
        <p className="text-xs text-destructive">{t("reasonRequired")}</p>
      )}
    </CommonDialog>
  );
}
