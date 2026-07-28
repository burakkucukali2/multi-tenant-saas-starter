"use client";

import { useState } from "react";

import { InviteCard } from "@components/features/settings/members/accept-invite/invite-card";
import { PlatformInviteCredentialsForm } from "@components/features/admin/platform-admins/accept-platform-invite/platform-invite-credentials-form";
import { LoginButton } from "@components/features/auth/login-button";
import { LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

interface PlatformAdminInviteAuthProps {
  token: string;
  email: string;
}

export function PlatformAdminInviteAuth({ token, email }: PlatformAdminInviteAuthProps) {
  const t = useTranslations("invite.platformAuth");
  const tAuth = useTranslations("auth.login");
  const [isNavigating, setIsNavigating] = useState(false);

  const inviteNext = `/invite/accept?token=${encodeURIComponent(token)}&type=platform`;

  if (isNavigating) {
    return (
      <InviteCard
        icon="loading"
        title={t("title")}
        description={t("description", { email })}
        action={
          <div className="flex flex-col items-center gap-3 py-2">
            <LoaderCircleIcon className="size-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{tAuth("redirecting")}</p>
          </div>
        }
      />
    );
  }

  return (
    <InviteCard
      icon="warning"
      title={t("title")}
      description={t("description", { email })}
      action={
        <div className="space-y-5 text-left">
          <LoginButton inviteNext={inviteNext} onNavigating={() => setIsNavigating(true)} />

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">{t("orCreateWithPassword")}</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <PlatformInviteCredentialsForm
            token={token}
            lockedEmail={email}
            onNavigating={() => setIsNavigating(true)}
          />
        </div>
      }
    />
  );
}
