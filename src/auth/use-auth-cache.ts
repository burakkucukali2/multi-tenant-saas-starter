"use client";

import { useAuthCacheContext } from "./auth-cache";

export function useAuthCache() {
  const { state, refreshAuth, invalidateSession } = useAuthCacheContext();
  return {
    user: state.user,
    loading: state.loading,
    hydrated: state.hydrated,
    isAuthenticated: state.user !== null,
    refreshAuth,
    invalidateSession,
  };
}
