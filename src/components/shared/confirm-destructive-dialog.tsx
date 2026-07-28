"use client";

import { useState, type ReactNode } from "react";

import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";

interface ConfirmDestructiveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pendingLabel: string;
  isPending?: boolean;
  disabled?: boolean;
  onConfirm: () => void | Promise<void>;
  trigger: ReactNode;
  children?: ReactNode;
  cancelLabel?: string;
}

export function ConfirmDestructiveDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel,
  isPending = false,
  disabled,
  onConfirm,
  trigger,
  children,
  cancelLabel,
}: ConfirmDestructiveDialogProps) {
  const [confirming, setConfirming] = useState(false);
  const pending = isPending || confirming;

  async function handleConfirm() {
    setConfirming(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setConfirming(false);
    }
  }

  function handleOpenChange(val: boolean) {
    if (!pending) {
      onOpenChange(val);
    }
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={trigger}
      title={title}
      description={description}
      cancelLabel={cancelLabel}
      actions={
        <Button variant="destructive" onClick={handleConfirm} disabled={disabled || pending}>
          {pending ? pendingLabel : confirmLabel}
        </Button>
      }
    >
      {children}
    </CommonDialog>
  );
}
