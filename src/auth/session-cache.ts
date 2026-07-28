import type { AppUser } from "@modules/auth/types/app-user";

import type { AuthCacheState } from "./auth-reducer";

export type UserCache = {
  userId: string;
  isAdmin: boolean;
  profileStatus: "active" | "banned" | "deleted" | "unauthenticated";
};

let moduleUserCache: UserCache | null = null;
let moduleAppUser: AppUser | null = null;

export function setAuthSessionCache(cache: UserCache, user: AppUser): void {
  moduleUserCache = cache;
  moduleAppUser = user;
}

export function getAuthSessionBootstrap(): AuthCacheState | null {
  if (!moduleUserCache || !moduleAppUser) {
    return null;
  }

  return {
    user: moduleAppUser,
    loading: false,
    hydrated: true,
    lastValidatedAt: Date.now(),
  };
}

export function clearAuthSessionCache(): void {
  moduleUserCache = null;
  moduleAppUser = null;
}
