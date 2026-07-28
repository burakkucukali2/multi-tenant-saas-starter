"use client";

import type { Dispatch } from "react";
import type { QueryClient } from "@tanstack/react-query";

import { browserAuthService } from "@services/browser";

import { runAuthOperation } from "./auth-operation-queue";
import type { AuthCacheAction } from "./auth-reducer";
import { clearAuthSessionCache } from "./session-cache";

export const LOGIN_PATH = "/login";

function shouldHardRedirect(redirectTo: string): boolean {
  if (typeof window === "undefined") return false;
  return !window.location.pathname.endsWith(redirectTo);
}

export async function executeInvalidateClientSession(options: {
  dispatch: Dispatch<AuthCacheAction>;
  queryClient?: QueryClient;
  redirectTo?: string;
}): Promise<void> {
  const { data } = await browserAuthService.getSession();

  if (data?.session) {
    await browserAuthService.signOut();
  }

  clearAuthSessionCache();
  options.dispatch({ type: "SIGN_OUT" });
  options.queryClient?.clear();

  if (options.redirectTo && shouldHardRedirect(options.redirectTo)) {
    window.location.href = options.redirectTo;
  }
}

export async function invalidateClientSession(options: {
  dispatch: Dispatch<AuthCacheAction>;
  queryClient?: QueryClient;
  redirectTo?: string;
}): Promise<void> {
  await runAuthOperation(() => executeInvalidateClientSession(options));
}
