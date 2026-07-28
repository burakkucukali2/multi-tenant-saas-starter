import {
  formatMoneyFromMinorUnits,
  formatMoneyInputFromMinorUnits,
  majorUnitsToMinor,
  minorUnitsToMajor,
  parseMoneyInputToMinorUnits,
  sanitizeMoneyInput,
} from "@lib/money";

describe("money", () => {
  it("converts USD minor units to major units", () => {
    expect(minorUnitsToMajor(2900, "usd")).toBe(29);
    expect(majorUnitsToMinor(29, "usd")).toBe(2900);
  });

  it("converts EUR minor units to major units", () => {
    expect(minorUnitsToMajor(44433, "eur")).toBe(444.33);
    expect(majorUnitsToMinor(444.33, "eur")).toBe(44433);
  });

  it("keeps JPY minor units aligned with Stripe zero-decimal currencies", () => {
    expect(minorUnitsToMajor(1000, "jpy")).toBe(1000);
    expect(majorUnitsToMinor(1000, "jpy")).toBe(1000);
  });

  it("formats USD with locale-aware currency output", () => {
    expect(formatMoneyFromMinorUnits(2900, "usd", "en-US")).toBe("$29.00");
    expect(formatMoneyFromMinorUnits(44433, "eur", "de-DE")).toMatch(/444,33/);
  });

  it("parses localized input into Stripe minor units", () => {
    expect(parseMoneyInputToMinorUnits("29.00", "usd", "en-US")).toBe(2900);
    expect(parseMoneyInputToMinorUnits("444,33", "eur", "de-DE")).toBe(44433);
    expect(parseMoneyInputToMinorUnits("1,234.56", "usd", "en-US")).toBe(123456);
  });

  it("formats and parses currency input values consistently", () => {
    const formatted = formatMoneyInputFromMinorUnits(44433, "eur", "de-DE");
    expect(parseMoneyInputToMinorUnits(formatted, "eur", "de-DE")).toBe(44433);
  });

  it("sanitizes invalid currency input characters", () => {
    expect(sanitizeMoneyInput("abc12.3x4", "en-US", "usd")).toBe("12.34");
    expect(sanitizeMoneyInput("12,34,5", "de-DE", "eur")).toBe("12,345");
  });
});
