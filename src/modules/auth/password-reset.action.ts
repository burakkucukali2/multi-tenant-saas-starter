"use server";

import { headers } from "next/headers";

import { getClientIp } from "@lib/server/client-ip";

import {
  requestAuthenticatedPasswordResetAction,
  requestPasswordResetForUserAction,
} from "@modules/password-reset/password-reset.actions";

export type SendForgotPasswordResult = { error: string } | null;

export async function sendForgotPasswordAction(
  email: string
): Promise<SendForgotPasswordResult> {
  try {
    const headerStore = await headers();
    await requestPasswordResetForUserAction(email, getClientIp(headerStore));
    return null;
  } catch {
    return { error: "failed" };
  }
}

export type SendPasswordResetResult = { error: string } | null;

export async function sendPasswordResetAction(): Promise<SendPasswordResetResult> {
  try {
    const headerStore = await headers();
    const result = await requestAuthenticatedPasswordResetAction(getClientIp(headerStore));

    if (result?.error === "no_email") {
      return { error: "No email address on account." };
    }
    if (result?.error === "oauth_only") {
      return { error: "Account does not use email/password login." };
    }
    if (result?.error) {
      return { error: "Failed to send password reset email." };
    }

    return null;
  } catch {
    return { error: "Failed to send password reset email." };
  }
}
