"use client";

import { useEffect, useReducer, useTransition } from "react";

import {
  extractPlatformAdminErrorRaw,
  normalizePlatformAdminErrorCode,
} from "@modules/platform-admins/platform-admin-errors";
import { acceptPlatformAdminInviteAction } from "@modules/platform-admins/platform-admins.actions";

import type { InviteState } from "@components/features/settings/members/accept-invite/use-accept-invite";

type Action = { type: "SUCCESS" } | { type: "ERROR"; message: string };

function reducer(_: InviteState, action: Action): InviteState {
  switch (action.type) {
    case "SUCCESS":
      return { status: "success" };
    case "ERROR":
      return { status: "error", message: action.message };
  }
}

export function useAcceptPlatformInvite(token: string, enabled: boolean): InviteState {
  const [state, dispatch] = useReducer(reducer, { status: "loading" });
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    startTransition(async () => {
      try {
        await acceptPlatformAdminInviteAction(token);
        if (!cancelled) dispatch({ type: "SUCCESS" });
      } catch (err: unknown) {
        if (cancelled) return;
        const raw = extractPlatformAdminErrorRaw(err);
        const code = normalizePlatformAdminErrorCode(raw);
        const message = code ?? (raw || "UNKNOWN");
        dispatch({ type: "ERROR", message });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [token, enabled]);

  return state;
}
