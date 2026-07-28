import { PROMO_MESSAGES, PromoCodeError } from "@modules/promo/promo.errors";

const CODE_REGEX = /^[A-Z0-9_-]{3,32}$/;

export function normalizePromoCode(code: string): string {
  return code.trim().toUpperCase();
}

export function validatePromoCodeFormat(code: string): void {
  if (!CODE_REGEX.test(code)) {
    throw new PromoCodeError("INVALID_CODE_FORMAT", PROMO_MESSAGES.INVALID_CODE_FORMAT);
  }
}

export function isExpired(expiresAt: string | null): boolean {
  if (!expiresAt) return false;
  return Date.parse(expiresAt) < Date.now();
}
