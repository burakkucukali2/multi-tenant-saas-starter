"use server";

import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";

import { getActiveLocale } from "@lib/i18n/locale";
import { createRequestContext } from "@lib/server/context";

import {
  completePasswordResetService,
  requestPasswordResetService,
  validatePasswordResetTokenService,
} from "./password-reset.service";
import type {
  CompletePasswordResetResult,
  PasswordResetTokenValidationResult,
} from "./types";

function getServiceSupabase(): IDatabaseClient {
  return createServiceRoleDatabaseClient() as unknown as IDatabaseClient;
}

export async function validatePasswordResetTokenAction(
  token: string
): Promise<PasswordResetTokenValidationResult> {
  const supabase = getServiceSupabase();
  return validatePasswordResetTokenService(supabase, token);
}

export async function completePasswordResetAction(input: {
  token: string;
  password: string;
}): Promise<CompletePasswordResetResult> {
  const locale = await getActiveLocale();
  const supabase = getServiceSupabase();
  return completePasswordResetService(supabase, { ...input, locale });
}

export async function requestPasswordResetForUserAction(
  email: string,
  requestIp: string
): Promise<void> {
  const locale = await getActiveLocale();
  const supabase = getServiceSupabase();
  await requestPasswordResetService(supabase, { email, locale, requestIp });
}

export async function requestAuthenticatedPasswordResetAction(
  requestIp: string
): Promise<{ error: string } | null> {
  try {
    const { user } = await createRequestContext();

    if (!user.email) {
      return { error: "no_email" };
    }

    const hasPasswordIdentity = user.identities?.some((identity) => identity.provider === "email") ?? false;
    if (!hasPasswordIdentity) {
      return { error: "oauth_only" };
    }

    const supabase = getServiceSupabase();
    await requestPasswordResetService(supabase, {
      email: user.email,
      locale: await getActiveLocale(),
      requestIp,
    });

    return null;
  } catch {
    return { error: "failed" };
  }
}
