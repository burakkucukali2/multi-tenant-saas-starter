import { normalizeAuthEmail } from "@lib/auth/normalize-email";

export function getSuperAdminEmail(): string | null {
  return normalizeAuthEmail(process.env.SUPER_ADMIN_EMAIL);
}

export function isSuperAdminDesignatedEmail(email: string | null | undefined): boolean {
  const designated = getSuperAdminEmail();
  if (!designated) return false;
  const normalized = normalizeAuthEmail(email);
  if (!normalized) return false;
  return normalized === designated;
}

export function isSuperAdminBootstrapEnabled(): boolean {
  return getSuperAdminEmail() !== null;
}
