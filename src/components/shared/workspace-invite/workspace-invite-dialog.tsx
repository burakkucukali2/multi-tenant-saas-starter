"use client";

import { useTranslations } from "next-intl";

import { InviteDialog } from "@components/shared/invite-core";
import { ROLE_LABELS } from "@lib/rbac/constants";
import { toast } from "@lib/toast";
import type { NonOwnerRole, Role } from "@lib/rbac/types";
import { getInviteErrorMessage } from "@modules/workspace/invites/invite-errors";
import { buildInviteMemberSchema } from "@modules/workspace/invites/schema/invite-member.schema";

interface WorkspaceInviteDialogProps {
  loading: boolean;
  onInvite: (email: string, role: Role) => Promise<string | null>;
}

const AVAILABLE_ROLES: NonOwnerRole[] = ["admin", "member"];

export function WorkspaceInviteDialog({ loading, onInvite }: WorkspaceInviteDialogProps) {
  const t = useTranslations("settings");
  const tInviteError = useTranslations("invite.errors");
  const tRole = useTranslations("common.roles");
  const tValidation = useTranslations("common.validation");
  const inviteMemberSchema = buildInviteMemberSchema({
    emailRequired: tValidation("emailRequired"),
    emailInvalid: tValidation("emailInvalid"),
  });

  async function handleInvite(email: string, role: string) {
    try {
      const error = await onInvite(email, role as Role);
      if (error) {
        toast.error(getInviteErrorMessage(tInviteError, error, t("inviteDialog.sendError")), {
          id: "invite-member",
        });
        return error;
      }
      toast.success(t("members.inviteSent"));
      return null;
    } catch (err: unknown) {
      const msg = getInviteErrorMessage(tInviteError, err, t("inviteDialog.sendError"));
      toast.error(msg, { id: "invite-member" });
      return msg;
    }
  }

  function validate(email: string, role: string) {
    const result = inviteMemberSchema.safeParse({ email, role });
    if (!result.success) {
      const emailIssue = result.error.issues.find(i => i.path[0] === "email");
      return emailIssue?.message ?? null;
    }
    return null;
  }

  return (
    <InviteDialog
      loading={loading}
      triggerLabel={t("members.inviteMember")}
      title={t("inviteDialog.title")}
      description={t("inviteDialog.description")}
      emailLabel={t("inviteDialog.emailAddress")}
      emailPlaceholder={t("inviteDialog.emailPlaceholder")}
      roleLabel={t("inviteDialog.role")}
      sendLabel={t("inviteDialog.sendInvite")}
      sendingLabel={t("inviteDialog.sending")}
      defaultRole="member"
      roleOptions={AVAILABLE_ROLES.map(r => ({
        value: r,
        label: tRole(r as keyof typeof ROLE_LABELS),
      }))}
      onInvite={handleInvite}
      validate={validate}
      triggerTestId="e2e-invite-member"
    />
  );
}
