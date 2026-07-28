export type PromoCodeErrorCode =
  | "NOT_FOUND"
  | "INACTIVE"
  | "EXPIRED"
  | "LIMIT_REACHED"
  | "ALREADY_USED"
  | "INVALID_CODE_FORMAT"
  | "DUPLICATE_CODE"
  | "STRIPE_CREATE_FAILED"
  | "DB_INSERT_FAILED"
  | "REDEMPTION_FAILED";

export class PromoCodeError extends Error {
  readonly code: PromoCodeErrorCode;

  constructor(code: PromoCodeErrorCode, message: string) {
    super(message);
    this.name = "PromoCodeError";
    this.code = code;
  }
}

export const PROMO_MESSAGES = {
  NOT_FOUND: "Promo code not found.",
  INACTIVE: "This promo code is no longer active.",
  EXPIRED: "This promo code has expired.",
  LIMIT_REACHED: "This promo code has reached its usage limit.",
  ALREADY_USED: "This promo code has already been used by your workspace.",
  INVALID_CODE_FORMAT:
    "Code must be 3–32 characters, letters, numbers, hyphens, or underscores.",
  DUPLICATE_CODE: (code: string) => `Promo code "${code}" already exists.`,
  STRIPE_CREATE_FAILED: (msg: string) => `Failed to create Stripe coupon: ${msg}`,
  DB_INSERT_FAILED: (msg: string) => `Failed to save promo code: ${msg}`,
  REDEMPTION_FAILED: (msg: string) => `Failed to record redemption: ${msg}`,
} as const;
