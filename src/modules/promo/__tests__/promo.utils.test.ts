import { PromoCodeError } from "../promo.errors";
import { isExpired, normalizePromoCode, validatePromoCodeFormat } from "../promo.utils";

describe("normalizePromoCode", () => {
  it("trims and uppercases", () => {
    expect(normalizePromoCode("  hello  ")).toBe("HELLO");
    expect(normalizePromoCode("save20")).toBe("SAVE20");
    expect(normalizePromoCode("ALREADY_UPPER")).toBe("ALREADY_UPPER");
  });

  it("handles empty string after trim", () => {
    expect(normalizePromoCode("   ")).toBe("");
  });
});

describe("validatePromoCodeFormat", () => {
  it("accepts valid codes", () => {
    expect(() => validatePromoCodeFormat("SAVE20")).not.toThrow();
    expect(() => validatePromoCodeFormat("ABC")).not.toThrow();
    expect(() => validatePromoCodeFormat("CODE-WITH-HYPHENS")).not.toThrow();
    expect(() => validatePromoCodeFormat("CODE_WITH_UNDERSCORE")).not.toThrow();
    expect(() => validatePromoCodeFormat("A1B2C3")).not.toThrow();
    expect(() => validatePromoCodeFormat("A".repeat(32))).not.toThrow();
  });

  it("throws PromoCodeError for codes shorter than 3 chars", () => {
    expect(() => validatePromoCodeFormat("AB")).toThrow(PromoCodeError);
    expect(() => validatePromoCodeFormat("A")).toThrow(PromoCodeError);
    expect(() => validatePromoCodeFormat("")).toThrow(PromoCodeError);
  });

  it("throws PromoCodeError for codes longer than 32 chars", () => {
    expect(() => validatePromoCodeFormat("A".repeat(33))).toThrow(PromoCodeError);
  });

  it("throws PromoCodeError for codes with invalid characters", () => {
    expect(() => validatePromoCodeFormat("SAVE 20")).toThrow(PromoCodeError);
    expect(() => validatePromoCodeFormat("SAVE@20")).toThrow(PromoCodeError);
    expect(() => validatePromoCodeFormat("lowercase")).toThrow(PromoCodeError);
    expect(() => validatePromoCodeFormat("CODE.WITH.DOTS")).toThrow(PromoCodeError);
  });

  it("sets error code to INVALID_CODE_FORMAT", () => {
    let err: unknown;
    try {
      validatePromoCodeFormat("bad code!");
    } catch (e) {
      err = e;
    }
    expect(err).toBeInstanceOf(PromoCodeError);
    expect((err as PromoCodeError).code).toBe("INVALID_CODE_FORMAT");
  });
});

describe("isExpired", () => {
  it("returns false for null expiry (no expiry)", () => {
    expect(isExpired(null)).toBe(false);
  });

  it("returns false for future expiry", () => {
    expect(isExpired("2099-12-31T00:00:00Z")).toBe(false);
  });

  it("returns true for past expiry", () => {
    expect(isExpired("2000-01-01T00:00:00Z")).toBe(true);
  });

  it("returns true for expiry one millisecond ago", () => {
    const pastMs = new Date(Date.now() - 1).toISOString();
    expect(isExpired(pastMs)).toBe(true);
  });

  it("handles edge case at the current time boundary", () => {
    const futureMs = new Date(Date.now() + 60000).toISOString();
    expect(isExpired(futureMs)).toBe(false);
  });
});
