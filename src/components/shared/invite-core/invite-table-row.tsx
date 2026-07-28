"use client";

import { InviteTableRowActions } from "@components/shared/invite-core/invite-table-row-actions";
import { InviteStatus } from "@components/shared/invite-core/invite-status";
import type { InviteTableRow } from "@components/shared/invite-core/invite-table";
import { formatDate } from "@lib/formatters/date";
import { MailIcon } from "lucide-react";

interface InviteTableRowItemProps {
  row: InviteTableRow;
  statusNamespace?: "settings.inviteStatus" | "admin.platformAdmins.inviteStatus";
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

export function InviteTableRowItem({
  row,
  statusNamespace = "settings.inviteStatus",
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
}: InviteTableRowItemProps) {
  const isPending = row.computedStatus === "pending";

  return (
    <div className="flex flex-col gap-0.5 px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
          <MailIcon className="size-4 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{row.email}</p>
          <p className="truncate text-xs text-muted-foreground">
            {row.roleLabel}
            {" · "}
            {row.inviterLabel ?? formatDate(row.createdAt)}
            {isPending && row.expiresLabel && (
              <span className="ml-1 text-muted-foreground/60">{row.expiresLabel}</span>
            )}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <InviteStatus status={row.computedStatus} namespace={statusNamespace} />
          <InviteTableRowActions
            inviteId={row.id}
            email={row.email}
            computedStatus={row.computedStatus}
            canManage={canManage}
            canDeleteArchived={canDeleteArchived}
            isResending={isResending}
            isRevoking={isRevoking}
            isDeleting={isDeleting}
            resendTitle={resendTitle}
            revokeTitle={revokeTitle}
            revokeDescription={revokeDescription}
            revokeConfirmLabel={revokeConfirmLabel}
            revokePendingLabel={revokePendingLabel}
            deleteTitle={deleteTitle}
            deleteDescription={deleteDescription}
            deleteConfirmLabel={deleteConfirmLabel}
            deletePendingLabel={deletePendingLabel}
            onResend={onResend}
            onRevoke={onRevoke}
            onDelete={onDelete}
          />
        </div>
      </div>
    </div>
  );
}
