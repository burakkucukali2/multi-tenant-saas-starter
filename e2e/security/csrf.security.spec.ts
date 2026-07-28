import { expect, test } from "../fixtures";

test.describe("CSRF @security @api", () => {
  test("forgot-password — rejects foreign Origin", { tag: ["@security", "@api"] }, async ({
    request,
  }) => {
    const response = await request.post("/api/auth/forgot-password", {
      headers: {
        "Content-Type": "application/json",
        Origin: "https://evil.example",
      },
      data: { email: "test@example.com" },
    });

    expect(response.status()).toBe(403);
    const body = await response.json();
    expect(body.error).toBe("Forbidden");
  });
});
