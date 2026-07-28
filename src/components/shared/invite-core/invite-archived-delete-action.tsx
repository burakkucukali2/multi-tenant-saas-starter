"use client";

import { useState } from "react";

import { ConfirmDestructiveDialog } from "@components/shared/confirm-destructive-dialog";
import { Button } from "@components/ui/button";
import { Loader2Icon, Trash2Icon } from "lucide-react";

interface InviteArchivedDeleteActionProps {
  email: string;
  isDeleting: boolean;
  disabled: boolean;
  title: string;
  description: (email: string) => string;
  confirmLabel: string;
  pendingLabel: string;
  onDelete: () => Promise<void>;
}

export function InviteArchivedDeleteAction({
  email,
  isDeleting,
  disabled,
  title,
  description,
  confirmLabel,
  pendingLabel,
  onDelete,
}: InviteArchivedDeleteActionProps) {
  const [open, setOpen] = useState(false);

  return (
    <ConfirmDestructiveDialog
      open={open}
      onOpenChange={setOpen}
      title={title}
      description={description(email)}
      confirmLabel={confirmLabel}
      pendingLabel={pendingLabel}
      isPending={isDeleting}
      onConfirm={onDelete}
      trigger={
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-destructive hover:text-destructive"
          disabled={disabled || isDeleting}
          title={title}
        >
          {isDeleting ? <Loader2Icon className="animate-spin" /> : <Trash2Icon />}
          <span className="sr-only">{title}</span>
        </Button>
      }
    />
  );
}
