"use client";

import { useAuthCache } from "@/src/auth/use-auth-cache";

export function useAuth() {
  const { user, loading, isAuthenticated } = useAuthCache();
  return { user, loading, isAuthenticated };
}
