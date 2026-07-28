"use client";

import { useEffect } from "react";

import { Button } from "@components/ui/button";
import { getInviteErrorMessage } from "@modules/workspace/invites/invite-errors";
import { useTranslations } from "next-intl";

import type { AcceptInviteInitialState } from "./accept-invite";
import { InviteCard } from "./invite-card";
import type { InviteState } from "./use-accept-invite";

const REDIRECT_DELAY_MS = 2500;

export type AcceptInviteSuccessLabels = {
  goTo: string;
  redirecting: string;
  usedGoTo: string;
};

export interface AcceptInviteViewProps {
  initialState: AcceptInviteInitialState;
  inviteState: InviteState;
  onGoToWorkspaces: () => void;
  onGoToLogin: () => void;
  successLabels?: AcceptInviteSuccessLabels;
}

type CardConfig = {
  icon: "loading" | "success" | "error" | "warning";
  title: string;
  description: string;
  action?: React.ReactNode;
};

function isTerminalInitialState(state: AcceptInviteInitialState): boolean {
  return state.status !== "valid";
}

export function AcceptInviteView({
  initialState,
  inviteState,
  onGoToWorkspaces,
  onGoToLogin,
  successLabels,
}: AcceptInviteViewProps) {
  const t = useTranslations("invite");
  const tInviteError = useTranslations("invite.errors");

  useEffect(() => {
    if (inviteState.status !== "success") return;
    const timer = setTimeout(onGoToWorkspaces, REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [inviteState.status, onGoToWorkspaces]);

  const card = isTerminalInitialState(initialState)
    ? resolveInitialStateCard({ initialState, t, onGoToWorkspaces, onGoToLogin, successLabels })
    : resolveInviteStateCard({ inviteState, t, tInviteError, onGoToWorkspaces, successLabels });

  return (
    <InviteCard
      icon={card.icon}
      title={card.title}
      description={card.description}
      action={card.action}
    />
  );
}

type ResolveInitialArgs = {
  initialState: AcceptInviteInitialState;
  t: ReturnType<typeof useTranslations<"invite">>;
  onGoToWorkspaces: () => void;
  onGoToLogin: () => void;
  successLabels?: AcceptInviteSuccessLabels;
};

type InitialStateResolver = (args: ResolveInitialArgs) => CardConfig;

const TERMINAL_STATE_MAP: Partial<
  Record<AcceptInviteInitialState["status"], InitialStateResolver>
> = {
  not_found: ({ t }) => ({
    icon: "error",
    title: t("notFound.title"),
    description: t("notFound.description"),
  }),
  revoked: ({ t }) => ({
    icon: "error",
    title: t("revoked.title"),
    description: t("revoked.description"),
  }),
  expired: ({ t }) => ({
    icon: "warning",
    title: t("expired.title"),
    description: t("expired.description"),
  }),
  used: ({ t, onGoToWorkspaces, successLabels }) => ({
    icon: "success",
    title: t("used.title"),
    description: t("used.description"),
    action: (
      <Button onClick={onGoToWorkspaces}>
        {successLabels?.usedGoTo ?? t("used.goToWorkspaces")}
      </Button>
    ),
  }),
  wrong_account: ({ initialState, t, onGoToLogin }) => ({
    icon: "warning",
    title: t("wrongAccount.title"),
    description: t("wrongAccount.description", {
      userEmail: (initialState as Extract<AcceptInviteInitialState, { status: "wrong_account" }>)
        .userEmail,
    }),
    action: (
      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">{t("wrongAccount.hint")}</p>
        <Button variant="outline" onClick={onGoToLogin}>
          {t("wrongAccount.signInDifferent")}
        </Button>
      </div>
    ),
  }),
};

function resolveInitialStateCard(args: ResolveInitialArgs): CardConfig {
  const resolver = TERMINAL_STATE_MAP[args.initialState.status];
  return resolver
    ? resolver(args)
    : { icon: "error", title: args.t("error.title"), description: args.t("error.fallback") };
}

type ResolveInviteArgs = {
  inviteState: InviteState;
  t: ReturnType<typeof useTranslations<"invite">>;
  tInviteError: ReturnType<typeof useTranslations<"invite.errors">>;
  onGoToWorkspaces: () => void;
  successLabels?: AcceptInviteSuccessLabels;
};

function resolveInviteStateCard({
  inviteState,
  t,
  tInviteError,
  onGoToWorkspaces,
  successLabels,
}: ResolveInviteArgs): CardConfig {
  switch (inviteState.status) {
    case "loading":
      return {
        icon: "loading",
        title: t("joining.title"),
        description: t("joining.description"),
      };
    case "success":
      return {
        icon: "success",
        title: t("success.title"),
        description: t("success.description"),
        action: (
          <div className="flex flex-col items-center gap-2">
            <Button onClick={onGoToWorkspaces}>
              {successLabels?.goTo ?? t("success.goToWorkspaces")}
            </Button>
            <p className="text-xs text-muted-foreground">
              {successLabels?.redirecting ?? t("success.redirecting")}
            </p>
          </div>
        ),
      };
    case "error":
      return {
        icon: "error",
        title: t("error.title"),
        description: getInviteErrorMessage(tInviteError, inviteState.message, t("error.fallback")),
        action: (
          <Button variant="outline" onClick={onGoToWorkspaces}>
            {t("error.goToWorkspaces")}
          </Button>
        ),
      };
  }
}
