"use client";

import { browserAuthService } from "@services/browser";

export async function signInWithGoogle(inviteNext?: string) {
  const callbackUrl = new URL(
    "/api/auth/callback",
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  );
  if (inviteNext?.startsWith("/")) {
    callbackUrl.searchParams.set("next", inviteNext);
  }

  const { data, error } = await browserAuthService.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callbackUrl.toString(),
    },
  });

  if (error) throw new Error(error.message);

  return data;
}

export async function signOut() {
  const { error } = await browserAuthService.signOut();

  if (error) throw new Error(error.message);
}

export type LoginCredentials = { email: string; password: string };

export type SigninResult = { status: "ok" } | { status: "error"; code: string; message: string };

export async function signInWithEmail(email: string, password: string): Promise<SigninResult> {
  const { error } = await browserAuthService.signInWithPassword({ email, password });

  if (error) {
    return { status: "error", code: error.status?.toString() ?? "unknown", message: error.message };
  }

  const { data, error: sessionError } = await browserAuthService.getSession();
  if (sessionError || !data?.session) {
    return {
      status: "error",
      code: "unknown",
      message: sessionError?.message ?? "Sign in failed.",
    };
  }

  return { status: "ok" };
}
