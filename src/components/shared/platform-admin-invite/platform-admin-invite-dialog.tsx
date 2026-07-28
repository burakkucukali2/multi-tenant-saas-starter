"use client";

import { useTranslations } from "next-intl";

import { InviteDialog } from "@components/shared/invite-core";
import { INVITABLE_PLATFORM_ROLES } from "@lib/rbac/platform";
import type { PlatformRole } from "@lib/rbac/platform";
import { toast } from "@lib/toast";
import { getPlatformAdminErrorMessage } from "@modules/platform-admins/platform-admin-errors";
import { buildInvitePlatformAdminSchema } from "@modules/platform-admins/schema/invite-platform-admin.schema";

interface PlatformAdminInviteDialogProps {
  loading: boolean;
  onInvite: (email: string, role: PlatformRole) => Promise<string | null>;
}

export function PlatformAdminInviteDialog({ loading, onInvite }: PlatformAdminInviteDialogProps) {
  const t = useTranslations("admin.platformAdmins.invite");
  const tInviteErrors = useTranslations("admin.platformAdmins.errors");
  const tValidation = useTranslations("common.validation");
  const invitePlatformAdminSchema = buildInvitePlatformAdminSchema({
    emailRequired: tValidation("emailRequired"),
    emailInvalid: tValidation("emailInvalid"),
  });

  async function handleInvite(email: string, role: string) {
    try {
      const error = await onInvite(email, role as PlatformRole);
      if (error) {
        toast.error(getPlatformAdminErrorMessage(tInviteErrors, error, t("sendError")), {
          id: "invite-platform-admin",
        });
        return error;
      }
      toast.success(t("sent"));
      return null;
    } catch (err: unknown) {
      const msg = getPlatformAdminErrorMessage(tInviteErrors, err, t("sendError"));
      toast.error(msg, { id: "invite-platform-admin" });
      return msg;
    }
  }

  function validate(email: string, role: string) {
    const result = invitePlatformAdminSchema.safeParse({ email, role });
    if (!result.success) {
      const emailIssue = result.error.issues.find(i => i.path[0] === "email");
      const message = emailIssue?.message;
      return typeof message === "string" ? message : null;
    }
    return null;
  }

  return (
    <InviteDialog
      loading={loading}
      triggerLabel={t("trigger")}
      title={t("title")}
      description={t("description")}
      emailLabel={t("email")}
      emailPlaceholder={t("emailPlaceholder")}
      roleLabel={t("role")}
      sendLabel={t("send")}
      sendingLabel={t("sending")}
      defaultRole="platform_viewer"
      roleOptions={INVITABLE_PLATFORM_ROLES.map(r => ({
        value: r,
        label: t(`roles.${r}`),
      }))}
      onInvite={handleInvite}
      validate={validate}
    />
  );
}
