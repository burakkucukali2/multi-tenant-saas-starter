import { SECURITY_HEADERS } from "@config/security-headers";

export { SECURITY_HEADERS };

export function applySecurityHeaders(headers: Headers): void {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) {
      headers.set(key, value);
    }
  }
}
