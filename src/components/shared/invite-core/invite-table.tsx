"use client";

import { useState } from "react";

import { InviteTableRowItem } from "@components/shared/invite-core/invite-table-row";
import type { InviteStatusValue } from "@components/shared/invite-core/invite-status";
import { EmptyState } from "@components/shared/empty-state";
import { Button } from "@components/ui/button";
import { MailIcon } from "lucide-react";

export type InviteTableRow = {
  id: string;
  email: string;
  roleLabel: string;
  computedStatus: InviteStatusValue;
  createdAt: string;
  expiresAt?: string;
  inviterLabel?: string;
  expiresLabel?: string;
};

interface InviteTableProps {
  rows: InviteTableRow[];
  statusNamespace?: "settings.inviteStatus" | "admin.platformAdmins.inviteStatus";
  canManage: boolean;
  canDeleteArchived: boolean;
  resendingId: string | null;
  revokingId: string | null;
  deletingId: string | null;
  emptyTitle: string;
  emptyDescription?: string;
  noPendingTitle: string;
  noPendingDescription?: string;
  showArchivedLabel: string;
  showArchivedCountLabel: (count: number) => string;
  hideArchivedLabel: string;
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

export function InviteTable({
  rows,
  statusNamespace = "settings.inviteStatus",
  canManage,
  canDeleteArchived,
  resendingId,
  revokingId,
  deletingId,
  emptyTitle,
  emptyDescription,
  noPendingTitle,
  noPendingDescription,
  showArchivedLabel,
  showArchivedCountLabel,
  hideArchivedLabel,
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
}: InviteTableProps) {
  const [showArchived, setShowArchived] = useState(false);
  const pending = rows.filter(r => r.computedStatus === "pending");
  const archived = rows.filter(
    r => r.computedStatus === "accepted" || r.computedStatus === "expired" || r.computedStatus === "revoked"
  );
  const visible = showArchived ? rows : pending;

  if (rows.length === 0) {
    return <EmptyState icon={MailIcon} title={emptyTitle} description={emptyDescription} />;
  }

  if (pending.length === 0 && !showArchived) {
    return (
      <div className="space-y-1 py-2">
        <EmptyState
          icon={MailIcon}
          title={noPendingTitle}
          description={noPendingDescription}
          action={
            archived.length > 0 ? (
              <Button variant="ghost" size="sm" onClick={() => setShowArchived(true)}>
                {showArchivedLabel}
              </Button>
            ) : undefined
          }
        />
      </div>
    );
  }

  return (
    <div>
      <div className="divide-y divide-border">
        {visible.map(row => (
          <InviteTableRowItem
            key={row.id}
            row={row}
            statusNamespace={statusNamespace}
            canManage={canManage}
            canDeleteArchived={canDeleteArchived}
            isResending={resendingId === row.id}
            isRevoking={revokingId === row.id}
            isDeleting={deletingId === row.id}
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
        ))}
      </div>
      {archived.length > 0 && (
        <div className="border-t border-border px-4 py-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground"
            onClick={() => setShowArchived(v => !v)}
          >
            {showArchived ? hideArchivedLabel : showArchivedCountLabel(archived.length)}
          </Button>
        </div>
      )}
    </div>
  );
}
