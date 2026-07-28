import { createContext, useContext } from "react";

import type { Dispatch } from "react";

import type { AuthCacheAction, AuthCacheState } from "./auth-reducer";

export type AuthCacheContextValue = {
  state: AuthCacheState;
  dispatch: Dispatch<AuthCacheAction>;
  refreshAuth: () => Promise<void>;
  invalidateSession: (redirectTo?: string) => Promise<void>;
};

export const AuthCacheContext = createContext<AuthCacheContextValue | null>(null);

export function useAuthCacheContext(): AuthCacheContextValue {
  const ctx = useContext(AuthCacheContext);
  if (!ctx) throw new Error("useAuthCacheContext must be used within AuthProvider");
  return ctx;
}
