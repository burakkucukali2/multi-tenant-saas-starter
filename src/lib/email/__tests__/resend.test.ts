const mockSend = jest.fn().mockResolvedValue({});

jest.mock("resend", () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: {
      send: mockSend,
    },
  })),
}));

import { sendInviteEmail, sendOtpEmail } from "../resend";

describe("Resend email i18n", () => {
  beforeEach(() => {
    mockSend.mockClear();
  });

  it("localizes invite email subject, body, and accept URL", async () => {
    await sendInviteEmail({
      to: "user@test.com",
      inviterName: "Alice",
      workspaceName: "Acme",
      token: "invite-token",
      locale: "tr",
    });

    const payload = mockSend.mock.calls[0][0];
    expect(payload.from).toBe("Acme <invites@resend.dev>");
    expect(payload.subject).toBe("Acme çalışma alanına davet edildiniz");
    expect(payload.html).toContain("Davet edildiniz");
    expect(payload.html).toContain("Daveti kabul et");
    expect(payload.html).toContain("http://localhost:3000/tr/davet/kabul-et?token=invite-token");
  });

  it("falls back to English for unsupported locales", async () => {
    await sendOtpEmail({
      to: "user@test.com",
      otp: "123456",
      locale: "zz",
    });

    const payload = mockSend.mock.calls[0][0];
    expect(payload.from).toBe("Launchpad <auth@resend.dev>");
    expect(payload.subject).toBe("Your Launchpad verification code");
    expect(payload.html).toContain("Your verification code");
    expect(payload.html).toContain("60 seconds");
  });
});
