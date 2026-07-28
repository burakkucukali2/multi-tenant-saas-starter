"use client";

import { useEffect, useReducer, useTransition } from "react";

import { acceptInviteAction } from "@modules/workspace/invites/invites.actions";

export type InviteState =
  | { status: "loading" }
  | { status: "success" }
  | { status: "error"; message: string };

type Action = { type: "SUCCESS" } | { type: "ERROR"; message: string };

function reducer(_: InviteState, action: Action): InviteState {
  switch (action.type) {
    case "SUCCESS":
      return { status: "success" };
    case "ERROR":
      return { status: "error", message: action.message };
  }
}

export function useAcceptInvite(token: string, enabled: boolean): InviteState {
  const [state, dispatch] = useReducer(reducer, { status: "loading" });
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    startTransition(async () => {
      try {
        const result = await acceptInviteAction(token);
        if (result?.error === "ALREADY_MEMBER") {
          if (!cancelled) dispatch({ type: "SUCCESS" });
          return;
        }

        if (result?.error) {
          if (!cancelled) dispatch({ type: "ERROR", message: result.error });
          return;
        }

        if (!cancelled) dispatch({ type: "SUCCESS" });
      } catch (err: unknown) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Something went wrong.";

        dispatch(message === "ALREADY_MEMBER" ? { type: "SUCCESS" } : { type: "ERROR", message });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token, enabled]);

  return state;
}
