const isProduction = process.env.NODE_ENV === "production";

export const SECURE_COOKIE_OPTIONS = {
  path: "/",
  sameSite: "lax" as const,
  secure: isProduction,
};

export function mergeSecureCookieOptions(options?: Record<string, unknown>) {
  return { ...SECURE_COOKIE_OPTIONS, ...options };
}
