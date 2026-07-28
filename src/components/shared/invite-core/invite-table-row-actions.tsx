"use client";

import { useState } from "react";

import { InviteArchivedDeleteAction } from "@components/shared/invite-core/invite-archived-delete-action";
import { ConfirmDestructiveDialog } from "@components/shared/confirm-destructive-dialog";
import { Button } from "@components/ui/button";
import { Loader2Icon, RefreshCwIcon, XIcon } from "lucide-react";

interface InviteTableRowActionsProps {
  inviteId: string;
  email: string;
  computedStatus: string;
  canManage: boolean;
  canDeleteArchived: boolean;
  isResending: boolean;
  isRevoking: boolean;
  isDeleting: boolean;
  resendTitle: string;
  revokeTitle: string;
  revokeDescription: (email: string) => string;
  revokeConfirmLabel: string;
  revokePendingLabel: string;
  deleteTitle: string;
  deleteDescription: (email: string) => string;
  deleteConfirmLabel: string;
  deletePendingLabel: string;
  onResend: (id: string) => Promise<void>;
  onRevoke: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function InviteTableRowActions({
  inviteId,
  email,
  computedStatus,
  canManage,
  canDeleteArchived,
  isResending,
  isRevoking,
  isDeleting,
  resendTitle,
  revokeTitle,
  revokeDescription,
  revokeConfirmLabel,
  revokePendingLabel,
  deleteTitle,
  deleteDescription,
  deleteConfirmLabel,
  deletePendingLabel,
  onResend,
  onRevoke,
  onDelete,
}: InviteTableRowActionsProps) {
  const [revokeOpen, setRevokeOpen] = useState(false);
  const isPending = computedStatus === "pending";
  const isExpired = computedStatus === "expired";
  const isArchived = !isPending;
  const canResend = canManage && (isPending || isExpired);
  const canRevoke = canManage && isPending;
  const canDelete = canDeleteArchived && isArchived;
  const actionDisabled = isResending || isRevoking || isDeleting;

  return (
    <>
      {canResend && (
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={actionDisabled}
          onClick={() => onResend(inviteId)}
          title={resendTitle}
        >
          {isResending ? <Loader2Icon className="animate-spin" /> : <RefreshCwIcon />}
          <span className="sr-only">{resendTitle}</span>
        </Button>
      )}
      {canRevoke && (
        <ConfirmDestructiveDialog
          open={revokeOpen}
          onOpenChange={setRevokeOpen}
          title={revokeTitle}
          description={revokeDescription(email)}
          confirmLabel={revokeConfirmLabel}
          pendingLabel={revokePendingLabel}
          isPending={isRevoking}
          onConfirm={() => onRevoke(inviteId)}
          trigger={
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-destructive hover:text-destructive"
              disabled={actionDisabled}
              title={revokeTitle}
            >
              {isRevoking ? <Loader2Icon className="animate-spin" /> : <XIcon />}
              <span className="sr-only">{revokeTitle}</span>
            </Button>
          }
        />
      )}
      {canDelete && (
        <InviteArchivedDeleteAction
          email={email}
          isDeleting={isDeleting}
          disabled={isResending || isRevoking}
          title={deleteTitle}
          description={deleteDescription}
          confirmLabel={deleteConfirmLabel}
          pendingLabel={deletePendingLabel}
          onDelete={() => onDelete(inviteId)}
        />
      )}
    </>
  );
}
