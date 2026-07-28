"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import type { AcceptInviteInitialState } from "@components/features/settings/members/accept-invite/accept-invite";
import { AcceptInviteView } from "@components/features/settings/members/accept-invite/accept-invite-view";
import { useAcceptPlatformInvite } from "./use-accept-platform-invite";

interface AcceptPlatformInviteProps {
  token: string;
  initialState: AcceptInviteInitialState;
}

export function AcceptPlatformInvite({ token, initialState }: AcceptPlatformInviteProps) {
  const router = useRouter();
  const t = useTranslations("invite.platform");
  const inviteState = useAcceptPlatformInvite(token, initialState.status === "valid");

  return (
    <AcceptInviteView
      initialState={initialState}
      inviteState={inviteState}
      onGoToWorkspaces={() => router.push("/platform-onboarding")}
      successLabels={{
        goTo: t("goToSetup"),
        redirecting: t("redirecting"),
        usedGoTo: t("goToAdmin"),
      }}
      onGoToLogin={() => router.push("/login")}
    />
  );
}
