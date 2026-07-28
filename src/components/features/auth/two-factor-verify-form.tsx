"use client";

import { useEffect } from "react";

import { useRouter } from "@/i18n/navigation";

// The email OTP login flow is now handled inline on the login page.
// This page is kept for backwards compatibility but immediately redirects.
export function TwoFactorVerifyForm() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/login");
  }, [router]);

  return null;
}
