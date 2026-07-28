import { generateInviteToken, getInviteExpiry } from "../invite-token";

describe("generateInviteToken", () => {
  it("returns a 64-character hex string", () => {
    const token = generateInviteToken();
    expect(token).toHaveLength(64);
    expect(token).toMatch(/^[0-9a-f]{64}$/);
  });

  it("generates unique tokens on each call", () => {
    const tokens = new Set(Array.from({ length: 20 }, () => generateInviteToken()));
    expect(tokens.size).toBe(20);
  });

  it("does not contain uppercase characters", () => {
    const token = generateInviteToken();
    expect(token).toBe(token.toLowerCase());
  });
});

describe("getInviteExpiry", () => {
  it("returns a Date approximately 48 hours in the future", () => {
    const before = Date.now();
    const expiry = getInviteExpiry();
    const after = Date.now();

    const expectedMs = 48 * 60 * 60 * 1000;
    const expiryMs = expiry.getTime();

    expect(expiryMs).toBeGreaterThanOrEqual(before + expectedMs);
    expect(expiryMs).toBeLessThanOrEqual(after + expectedMs + 1000);
  });

  it("returns a Date instance", () => {
    expect(getInviteExpiry()).toBeInstanceOf(Date);
  });

  it("returns future dates on subsequent calls", () => {
    const now = Date.now();
    const expiry1 = getInviteExpiry();
    const expiry2 = getInviteExpiry();
    expect(expiry1.getTime()).toBeGreaterThan(now);
    expect(expiry2.getTime()).toBeGreaterThan(now);
  });
});
