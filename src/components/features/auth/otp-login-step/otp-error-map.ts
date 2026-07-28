/** Maps error codes from /api/2fa/verify-login-otp to auth.mfa i18n keys. */
export const OTP_ERROR_KEY_MAP: Record<string, string> = {
  invalid: "invalidCode",
  expired: "expiredCode",
  too_many_attempts: "tooManyAttempts",
};
