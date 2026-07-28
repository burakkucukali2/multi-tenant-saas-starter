"use client";

import { useTranslations } from "next-intl";

import { InviteTable, type InviteTableRow } from "@components/shared/invite-core/invite-table";
import { formatDate } from "@lib/formatters/date";
import type { PlatformAdminInviteWithComputed } from "@modules/platform-admins/types";

interface PlatformAdminInviteListProps {
  invites: PlatformAdminInviteWithComputed[];
  canManage: boolean;
  canDeleteArchived: boolean;
  resendingId: string | null;
  revokingId: string | null;
  deletingId: string | null;
  onResend: (id: string, email: string) => Promise<void>;
  onRevoke: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function PlatformAdminInviteList({
  invites,
  canManage,
  canDeleteArchived,
  resendingId,
  revokingId,
  deletingId,
  onResend,
  onRevoke,
  onDelete,
}: PlatformAdminInviteListProps) {
  const t = useTranslations("admin.platformAdmins.pending");
  const tRow = useTranslations("admin.platformAdmins.inviteRow");
  const tRevoke = useTranslations("admin.platformAdmins.revokeDialog");
  const tDelete = useTranslations("admin.platformAdmins.deleteArchivedDialog");
  const tRoles = useTranslations("admin.platformAdmins.roles");

  const rows: InviteTableRow[] = invites.map(invite => ({
    id: invite.id,
    email: invite.email,
    roleLabel: tRoles(invite.role),
    computedStatus: invite.computedStatus,
    createdAt: invite.created_at,
    expiresAt: invite.expires_at,
    expiresLabel:
      invite.computedStatus === "pending"
        ? tRow("expires", { date: formatDate(invite.expires_at) })
        : undefined,
    inviterLabel:
      invite.inviter_name || invite.inviter_email
        ? tRow("invitedBy", {
            date: formatDate(invite.created_at),
            name: (invite.inviter_name ?? invite.inviter_email) as string,
          })
        : tRow("invited", { date: formatDate(invite.created_at) }),
  }));

  return (
    <InviteTable
      rows={rows}
      statusNamespace="admin.platformAdmins.inviteStatus"
      canManage={canManage}
      canDeleteArchived={canDeleteArchived}
      resendingId={resendingId}
      revokingId={revokingId}
      deletingId={deletingId}
      emptyTitle={t("empty")}
      emptyDescription={t("emptyDescription")}
      noPendingTitle={t("noPending")}
      noPendingDescription={undefined}
      showArchivedLabel={t("showArchived")}
      showArchivedCountLabel={count => t("showArchivedCount", { count })}
      hideArchivedLabel={t("hideArchived")}
      resendTitle={tRevoke("resendTitle")}
      revokeTitle={tRevoke("title")}
      revokeDescription={email => tRevoke("description", { email })}
      revokeConfirmLabel={tRevoke("confirm")}
      revokePendingLabel={tRevoke("cancelling")}
      deleteTitle={tDelete("title")}
      deleteDescription={email => tDelete("description", { email })}
      deleteConfirmLabel={tDelete("confirm")}
      deletePendingLabel={tDelete("deleting")}
      onResend={id => {
        const email = invites.find(i => i.id === id)?.email;
        if (!email) return Promise.resolve();
        return onResend(id, email);
      }}
      onRevoke={onRevoke}
      onDelete={onDelete}
    />
  );
}
