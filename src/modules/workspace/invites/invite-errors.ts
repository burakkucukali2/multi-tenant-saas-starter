export const INVITE_ERROR_CODES = [
  "INVITE_ALREADY_PENDING",
  "INVITE_NOT_FOUND",
  "INVITE_ALREADY_ACCEPTED",
  "INVITE_REVOKED",
  "INVITE_EXPIRED",
  "INVITE_NOT_PENDING",
  "INVITE_NOT_ARCHIVED",
  "EMAIL_MISMATCH",
  "ALREADY_MEMBER",
  "PROFILE_NOT_FOUND",
  "FORBIDDEN",
  "PLATFORM_ADMIN_CANNOT_JOIN_WORKSPACE",
  "PLATFORM_ADMIN_CANNOT_CREATE_WORKSPACE",
  "UNKNOWN",
] as const;

export type InviteErrorCode = (typeof INVITE_ERROR_CODES)[number];

const INVITE_ERROR_CODE_SET = new Set<string>(INVITE_ERROR_CODES);

export function isInviteErrorCode(value: string): value is InviteErrorCode {
  return INVITE_ERROR_CODE_SET.has(value);
}

export function normalizeInviteErrorCode(error: unknown): InviteErrorCode {
  const raw = error instanceof Error ? error.message : String(error ?? "");

  for (const code of INVITE_ERROR_CODES) {
    if (code !== "UNKNOWN" && raw.includes(code)) return code;
  }

  return "UNKNOWN";
}

export function getInviteErrorMessage(
  t: (key: string) => string,
  error: unknown,
  fallback?: string
): string {
  const code = normalizeInviteErrorCode(error);
  return code === "UNKNOWN" && fallback ? fallback : t(code);
}
