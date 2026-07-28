"use client";

export async function apiVerifyPreAuthOtp(email: string, code: string): Promise<void> {
  const res = await fetch("/api/2fa/verify-login-otp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "unexpected");
  }
}
