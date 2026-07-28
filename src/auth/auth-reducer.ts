import type { AppUser } from "@modules/auth/types/app-user";

export type AuthCacheState = {
  user: AppUser | null;
  loading: boolean;
  hydrated: boolean;
  lastValidatedAt?: number;
};

export type AuthCacheAction =
  | { type: "HYDRATE"; user: AppUser | null }
  | { type: "SIGN_IN"; user: AppUser }
  | { type: "SIGN_OUT" };

export const initialAuthState: AuthCacheState = {
  user: null,
  loading: true,
  hydrated: false,
};

export function authReducer(state: AuthCacheState, action: AuthCacheAction): AuthCacheState {
  switch (action.type) {
    case "HYDRATE":
      return { user: action.user, loading: false, hydrated: true, lastValidatedAt: Date.now() };
    case "SIGN_IN":
      return { user: action.user, loading: false, hydrated: true, lastValidatedAt: Date.now() };
    case "SIGN_OUT":
      return { user: null, loading: false, hydrated: true };
    default:
      return state;
  }
}
