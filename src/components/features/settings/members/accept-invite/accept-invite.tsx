"use client";

import { useRouter } from "next/navigation";

import { useAcceptInvite } from "./use-accept-invite";
import { AcceptInviteView } from "./accept-invite-view";

export type AcceptInviteInitialState =
  | { status: "valid"; inviteEmail: string }
  | { status: "wrong_account"; userEmail: string }
  | { status: "not_found" }
  | { status: "expired" }
  | { status: "used" }
  | { status: "revoked" };

interface AcceptInviteProps {
  token: string;
  initialState: AcceptInviteInitialState;
}

export function AcceptInvite({ token, initialState }: AcceptInviteProps) {
  const router = useRouter();
  const inviteState = useAcceptInvite(token, initialState.status === "valid");

  return (
    <AcceptInviteView
      initialState={initialState}
      inviteState={inviteState}
      onGoToWorkspaces={() => router.push("/workspaces")}
      onGoToLogin={() => router.push("/login")}
    />
  );
}
