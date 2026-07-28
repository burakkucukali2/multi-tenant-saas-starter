import { getContactSalesUrl } from "../contact-sales-url";

describe("getContactSalesUrl", () => {
  const key = "NEXT_PUBLIC_CONTACT_SALES_URL";
  const previous = process.env[key];

  afterEach(() => {
    if (previous === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = previous;
    }
  });

  it("returns undefined when unset", () => {
    delete process.env[key];
    expect(getContactSalesUrl()).toBeUndefined();
  });

  it("returns trimmed value when set", () => {
    process.env[key] = " https://example.com/sales ";
    expect(getContactSalesUrl()).toBe("https://example.com/sales");
  });

  it("returns undefined for whitespace-only value", () => {
    process.env[key] = "   ";
    expect(getContactSalesUrl()).toBeUndefined();
  });
});
