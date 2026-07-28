import { PROMO_MESSAGES, PromoCodeError } from "../promo.errors";

describe("PromoCodeError", () => {
  it("constructs with correct code and message", () => {
    const err = new PromoCodeError("NOT_FOUND", "Promo code not found.");
    expect(err.code).toBe("NOT_FOUND");
    expect(err.message).toBe("Promo code not found.");
    expect(err.name).toBe("PromoCodeError");
    expect(err).toBeInstanceOf(Error);
  });

  it("all error codes are constructable", () => {
    const codes = [
      "NOT_FOUND",
      "INACTIVE",
      "EXPIRED",
      "LIMIT_REACHED",
      "ALREADY_USED",
      "INVALID_CODE_FORMAT",
      "DUPLICATE_CODE",
      "STRIPE_CREATE_FAILED",
      "DB_INSERT_FAILED",
      "REDEMPTION_FAILED",
    ] as const;

    codes.forEach(code => {
      expect(() => new PromoCodeError(code, "test")).not.toThrow();
      const err = new PromoCodeError(code, "msg");
      expect(err.code).toBe(code);
    });
  });
});

describe("PROMO_MESSAGES", () => {
  it("static messages are strings", () => {
    expect(typeof PROMO_MESSAGES.NOT_FOUND).toBe("string");
    expect(typeof PROMO_MESSAGES.INACTIVE).toBe("string");
    expect(typeof PROMO_MESSAGES.EXPIRED).toBe("string");
    expect(typeof PROMO_MESSAGES.LIMIT_REACHED).toBe("string");
    expect(typeof PROMO_MESSAGES.ALREADY_USED).toBe("string");
    expect(typeof PROMO_MESSAGES.INVALID_CODE_FORMAT).toBe("string");
  });

  it("DUPLICATE_CODE includes the code in the message", () => {
    const msg = PROMO_MESSAGES.DUPLICATE_CODE("SAVE20");
    expect(msg).toContain("SAVE20");
    expect(typeof msg).toBe("string");
  });

  it("STRIPE_CREATE_FAILED includes the underlying message", () => {
    const msg = PROMO_MESSAGES.STRIPE_CREATE_FAILED("api key invalid");
    expect(msg).toContain("api key invalid");
  });

  it("DB_INSERT_FAILED includes the underlying message", () => {
    const msg = PROMO_MESSAGES.DB_INSERT_FAILED("unique violation");
    expect(msg).toContain("unique violation");
  });

  it("REDEMPTION_FAILED includes the underlying message", () => {
    const msg = PROMO_MESSAGES.REDEMPTION_FAILED("timeout");
    expect(msg).toContain("timeout");
  });
});
