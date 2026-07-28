const PLATFORM_ADMIN_ERROR_CODES = [
  "INVITE_ALREADY_PENDING",
  "ALREADY_PLATFORM_ADMIN",
  "INVITE_NOT_FOUND",
  "INVITE_ALREADY_ACCEPTED",
  "INVITE_REVOKED",
  "INVITE_EXPIRED",
  "INVITE_NOT_PENDING",
  "INVITE_INVALID",
  "EMAIL_MISMATCH",
  "ADMIN_NOT_FOUND",
  "LAST_SUPER_ADMIN",
  "CANNOT_REMOVE_SUPER_ADMIN",
  "AUTH_USER_DELETE_FAILED",
  "ADMIN_REMOVE_FAILED",
  "FORBIDDEN",
  "USER_ALREADY_EXISTS",
  "TENANT_USER_CANNOT_BECOME_PLATFORM_ADMIN",
  "SUPER_ADMIN_EMAIL_RESERVED",
  "CANNOT_DISABLE_SUPER_ADMIN",
  "CANNOT_MODIFY_PLATFORM_ADMIN",
  "MAGIC_LINK_FAILED",
  "ONBOARDING_REQUIRED",
] as const;

export type PlatformAdminErrorCode = (typeof PLATFORM_ADMIN_ERROR_CODES)[number];

export function extractPlatformAdminErrorRaw(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (error !== null && typeof error === "object") {
    const record = error as Record<string, unknown>;
    if (typeof record.message === "string") return record.message;
    if (typeof record.code === "string") return record.code;
    const nested = record.error;
    if (nested !== null && typeof nested === "object") {
      const nestedRecord = nested as Record<string, unknown>;
      if (typeof nestedRecord.message === "string") return nestedRecord.message;
    }
  }
  return "";
}

export function normalizePlatformAdminErrorCode(raw: string): PlatformAdminErrorCode | null {
  if (raw.includes("admin_audit_logs") && raw.includes("admin_id")) {
    return "ADMIN_REMOVE_FAILED";
  }
  for (const code of PLATFORM_ADMIN_ERROR_CODES) {
    if (raw.includes(code)) return code;
  }
  return null;
}

export function throwPlatformAdminServiceError(
  err: unknown,
  fallback: PlatformAdminErrorCode = "FORBIDDEN"
): never {
  const raw = extractPlatformAdminErrorRaw(err);
  const mapped = normalizePlatformAdminErrorCode(raw);
  throw new Error(mapped ?? (raw.length > 0 ? raw : fallback));
}

export function getPlatformAdminErrorMessage(
  t: (key: string) => string | null | undefined,
  error: unknown,
  fallback: string
): string {
  const code = normalizePlatformAdminErrorCode(extractPlatformAdminErrorRaw(error));
  if (!code) return fallback;
  try {
    const translated = t(code);
    if (typeof translated === "string" && translated.trim().length > 0) {
      return translated;
    }
  } catch {
    /* key missing */
  }
  return fallback;
}
