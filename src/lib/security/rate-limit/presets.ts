export type RateLimitPreset = {
  maxRequests: number;
  windowMs: number;
};

export const RATE_LIMIT_PRESETS = {
  global: { maxRequests: 120, windowMs: 60_000 },
  auth: { maxRequests: 20, windowMs: 60_000 },
  sensitive: { maxRequests: 10, windowMs: 60_000 },
  otpSend: { maxRequests: 3, windowMs: 60_000 },
} as const satisfies Record<string, RateLimitPreset>;

export const API_RATE_LIMIT_ROUTES: Record<string, RateLimitPreset> = {
  "/api/auth/forgot-password": RATE_LIMIT_PRESETS.sensitive,
  "/api/auth/reset-password": RATE_LIMIT_PRESETS.sensitive,
  "/api/2fa/send-otp": RATE_LIMIT_PRESETS.otpSend,
  "/api/2fa/verify-login-otp": RATE_LIMIT_PRESETS.auth,
  "/api/2fa/verify-otp": RATE_LIMIT_PRESETS.auth,
  "/api/auth/callback": RATE_LIMIT_PRESETS.auth,
};
