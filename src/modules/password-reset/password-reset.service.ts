import {
  createEphemeralAuthService,
  createServiceRoleAuthAdminService,
} from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";
import bcrypt from "bcryptjs";

import {
  sendOAuthOnlyPasswordResetEmail,
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
} from "@lib/email/resend";
import { getLocalizedPath } from "@lib/i18n/locale";
import {
  generatePasswordResetToken,
  getPasswordResetExpiry,
  hashPasswordResetToken,
} from "@lib/password-reset-token";
import { checkRateLimit } from "@lib/rate-limit/in-memory";

import {
  deleteActivePasswordResetTokensByUserId,
  deletePasswordHistoryBeyondLimit,
  getPasswordResetTokenByHash,
  getProfileIdByEmail,
  getRecentPasswordHistory,
  insertPasswordHistory,
  insertPasswordResetToken,
  markPasswordResetTokenUsed,
} from "./password-reset.repository";
import type {
  CompletePasswordResetResult,
  PasswordResetTokenValidationResult,
  RequestPasswordResetResult,
} from "./types";

const BCRYPT_ROUNDS = 12;
const PASSWORD_HISTORY_LIMIT = 3;
const MIN_PASSWORD_LENGTH = 12;

const emailRateMap = new Map<string, { count: number; resetAt: number }>();
const ipRateMap = new Map<string, { count: number; resetAt: number }>();

const EMAIL_RATE_MAX = 3;
const EMAIL_RATE_WINDOW_MS = 10 * 60 * 1000;
const IP_RATE_MAX = 5;
const IP_RATE_WINDOW_MS = 60 * 60 * 1000;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function formatOAuthProviders(providers: string[]): string {
  return providers
    .map((provider) => provider.charAt(0).toUpperCase() + provider.slice(1))
    .join(", ");
}

export function checkPasswordResetRateLimit(email: string, ip: string): boolean {
  const normalizedEmail = normalizeEmail(email);
  const emailAllowed = checkRateLimit(
    emailRateMap,
    normalizedEmail,
    EMAIL_RATE_MAX,
    EMAIL_RATE_WINDOW_MS
  );
  const ipAllowed = checkRateLimit(ipRateMap, ip, IP_RATE_MAX, IP_RATE_WINDOW_MS);
  return emailAllowed && ipAllowed;
}

export async function requestPasswordResetService(
  supabase: IDatabaseClient,
  input: { email: string; locale: string; requestIp: string }
): Promise<RequestPasswordResetResult> {
  if (!checkPasswordResetRateLimit(input.email, input.requestIp)) {
    return { ok: false, error: "rate_limited" };
  }

  const normalizedEmail = normalizeEmail(input.email);
  const userId = await getProfileIdByEmail(supabase, normalizedEmail);

  if (!userId) {
    return { ok: true };
  }

  const authAdmin = createServiceRoleAuthAdminService();
  const { data, error: authError } = await authAdmin.getUserById(userId);
  const authUser = data?.user;

  if (authError || !authUser?.email) {
    return { ok: true };
  }

  const identities = authUser.identities ?? [];
  const hasEmailIdentity = identities.some((identity) => identity.provider === "email");
  const oauthProviders = identities
    .map((identity) => identity.provider)
    .filter((provider) => provider !== "email");

  if (!hasEmailIdentity) {
    if (oauthProviders.length > 0) {
      await sendOAuthOnlyPasswordResetEmail({
        to: authUser.email,
        providers: formatOAuthProviders(oauthProviders),
        locale: input.locale,
      });
    }
    return { ok: true };
  }

  const rawToken = generatePasswordResetToken();
  const tokenHash = hashPasswordResetToken(rawToken);

  await deleteActivePasswordResetTokensByUserId(supabase, userId);
  await insertPasswordResetToken(supabase, {
    user_id: userId,
    token_hash: tokenHash,
    expires_at: getPasswordResetExpiry().toISOString(),
    request_ip: input.requestIp,
  });

  const resetPath = getLocalizedPath("/reset-password", input.locale);
  const resetUrl = new URL(resetPath, APP_URL);
  resetUrl.searchParams.set("token", rawToken);

  await sendPasswordResetEmail({
    to: authUser.email,
    resetUrl: resetUrl.toString(),
    locale: input.locale,
  });

  return { ok: true };
}

export async function validatePasswordResetTokenService(
  supabase: IDatabaseClient,
  rawToken: string
): Promise<PasswordResetTokenValidationResult> {
  const tokenHash = hashPasswordResetToken(rawToken.trim());
  const record = await getPasswordResetTokenByHash(supabase, tokenHash);

  if (!record) {
    return { valid: false, reason: "invalid" };
  }

  if (record.used_at) {
    return { valid: false, reason: "used" };
  }

  if (new Date(record.expires_at) < new Date()) {
    return { valid: false, reason: "expired" };
  }

  return { valid: true, userId: record.user_id, tokenId: record.id };
}

async function passwordMatchesCurrentAuthPassword(email: string, password: string): Promise<boolean> {
  try {
    const auth = createEphemeralAuthService();
    const { data, error } = await auth.signInWithPassword({ email, password });

    if (error || !data?.session) {
      return false;
    }

    await auth.signOut();
    return true;
  } catch {
    return false;
  }
}

async function hashPasswordForHistory(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

async function passwordMatchesHistory(password: string, hashes: string[]): Promise<boolean> {
  for (const hash of hashes) {
    if (await bcrypt.compare(password, hash)) {
      return true;
    }
  }
  return false;
}

export async function completePasswordResetService(
  supabase: IDatabaseClient,
  input: { token: string; password: string; locale: string }
): Promise<CompletePasswordResetResult> {
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: "weak_password" };
  }

  const tokenValidation = await validatePasswordResetTokenService(supabase, input.token);

  if (!tokenValidation.valid) {
    if (tokenValidation.reason === "expired") {
      return { ok: false, error: "expired_token" };
    }
    if (tokenValidation.reason === "used") {
      return { ok: false, error: "used_token" };
    }
    return { ok: false, error: "invalid_token" };
  }

  const userId = tokenValidation.userId;
  const authAdmin = createServiceRoleAuthAdminService();
  const { data, error: authError } = await authAdmin.getUserById(userId);
  const authUser = data?.user;

  if (authError || !authUser?.email) {
    return { ok: false, error: "invalid_token" };
  }

  const history = await getRecentPasswordHistory(supabase, userId, PASSWORD_HISTORY_LIMIT);
  if (await passwordMatchesHistory(input.password, history.map((entry) => entry.password_hash))) {
    return { ok: false, error: "password_reused" };
  }

  if (await passwordMatchesCurrentAuthPassword(authUser.email, input.password)) {
    return { ok: false, error: "password_reused" };
  }

  const tokenConsumed = await markPasswordResetTokenUsed(supabase, tokenValidation.tokenId);
  if (!tokenConsumed) {
    return { ok: false, error: "used_token" };
  }

  const { error: updateError } = await authAdmin.updateUserById(userId, {
    password: input.password,
  });

  if (updateError) {
    const message = updateError.message.toLowerCase();
    if (message.includes("weak") || message.includes("password")) {
      return { ok: false, error: "weak_password" };
    }
    return { ok: false, error: "update_failed" };
  }

  const passwordHash = await hashPasswordForHistory(input.password);
  await insertPasswordHistory(supabase, { user_id: userId, password_hash: passwordHash });
  await deletePasswordHistoryBeyondLimit(supabase, userId, PASSWORD_HISTORY_LIMIT);

  await authAdmin.signOut(userId, "global");

  await sendPasswordChangedEmail({
    to: authUser.email,
    changedAt: new Date().toISOString(),
    locale: input.locale,
  });

  return { ok: true };
}
