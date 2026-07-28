"use client";

import { useTranslations } from "next-intl";

import { InviteTable, type InviteTableRow } from "@components/shared/invite-core/invite-table";
import { formatDate } from "@lib/formatters/date";
import { ROLE_LABELS } from "@lib/rbac/constants";
import type { InviteWithInviter } from "@modules/workspace/invites/invites.types";

interface InviteListProps {
  invites: InviteWithInviter[];
  canManage: boolean;
  canDeleteArchived: boolean;
  resendingId: string | null;
  revokingId: string | null;
  deletingId: string | null;
  onResend: (id: string) => Promise<void>;
  onRevoke: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function InviteList({
  invites,
  canManage,
  canDeleteArchived,
  resendingId,
  revokingId,
  deletingId,
  onResend,
  onRevoke,
  onDelete,
}: InviteListProps) {
  const t = useTranslations("settings.members");
  const tRow = useTranslations("settings.inviteRow");
  const tRevoke = useTranslations("settings.revokeDialog");
  const tDelete = useTranslations("settings.deleteArchivedDialog");

  const rows: InviteTableRow[] = invites.map(invite => ({
    id: invite.id,
    email: invite.email,
    roleLabel: ROLE_LABELS[invite.role],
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
      canManage={canManage}
      canDeleteArchived={canDeleteArchived}
      resendingId={resendingId}
      revokingId={revokingId}
      deletingId={deletingId}
      emptyTitle={t("noInvitationsSent")}
      emptyDescription={t("noInvitationsSentDescription")}
      noPendingTitle={t("noPendingInvitations")}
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
      onResend={onResend}
      onRevoke={onRevoke}
      onDelete={onDelete}
    />
  );
}
