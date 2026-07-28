"use client";

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { isInvalidRefreshTokenError } from "@lib/auth/invalid-session";
import { getPathnameWithoutLocale, isLocaleOnlyNavigation } from "@lib/i18n/locale";
import { usePathname } from "@/i18n/navigation";
import { usePathname as useNextPathname } from "next/navigation";
import { checkIsPlatformAdminAction, getProfileStatusAction } from "@modules/auth/auth.actions";
import { browserAuthService } from "@services/browser";
import type { AuthSession } from "@services/interfaces/types";

import { AuthCacheContext } from "./auth-cache";
import { runAuthOperation } from "./auth-operation-queue";
import {
  executeInvalidateClientSession,
  invalidateClientSession,
  LOGIN_PATH,
} from "./invalidate-client-session";
import { mapSessionUser } from "./map-app-user";
import { authReducer, initialAuthState } from "./auth-reducer";
import { clearAuthSessionCache, getAuthSessionBootstrap, setAuthSessionCache } from "./session-cache";

const BLOCKED_STATUS_ROUTES: Partial<Record<string, string>> = {
  banned: "/banned",
  deleted: "/deleted",
  unauthenticated: LOGIN_PATH,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);

  useLayoutEffect(() => {
    const bootstrap = getAuthSessionBootstrap();
    if (bootstrap?.user) {
      dispatch({ type: "HYDRATE", user: bootstrap.user });
    }
  }, []);
  const adminRef = useRef(false);
  const pathname = usePathname();
  const nextPathname = useNextPathname();
  const queryClient = useQueryClient();
  const hydratePromiseRef = useRef<Promise<void> | null>(null);
  const skipNextPathnameRefreshRef = useRef(false);
  const previousRouteRef = useRef({
    pathname,
    pathnameWithoutLocale: getPathnameWithoutLocale(nextPathname),
  });

  const invalidateSession = useCallback(
    async (redirectTo?: string) => {
      await invalidateClientSession({
        dispatch,
        queryClient,
        redirectTo,
      });
    },
    [queryClient]
  );

  const hydrateSession = useCallback(
    async (_session: AuthSession | null, isCancelled: () => boolean) => {
      const { data, error: userError } = await browserAuthService.getUser();
      const validatedUser = data?.user ?? null;

      if (isCancelled()) return;

      if (userError || !validatedUser) {
        adminRef.current = false;
        clearAuthSessionCache();
        dispatch({ type: "SIGN_OUT" });

        if (userError && isInvalidRefreshTokenError(userError)) {
          await browserAuthService.signOut();
          return;
        }

        if (_session?.user) {
          await executeInvalidateClientSession({
            dispatch,
            queryClient,
            redirectTo: LOGIN_PATH,
          });
        }
        return;
      }

      const preliminaryUser = mapSessionUser(validatedUser, adminRef.current);
      dispatch({ type: "HYDRATE", user: preliminaryUser });

      const [{ status }, isAdmin] = await Promise.all([
        getProfileStatusAction(),
        checkIsPlatformAdminAction(),
      ]);

      if (isCancelled()) return;

      const blockedRoute = BLOCKED_STATUS_ROUTES[status];
      if (blockedRoute) {
        await executeInvalidateClientSession({
          dispatch,
          queryClient,
          redirectTo: blockedRoute,
        });
        return;
      }

      adminRef.current = isAdmin;
      const appUser = mapSessionUser(validatedUser, isAdmin);
      setAuthSessionCache(
        {
          userId: validatedUser.id,
          isAdmin,
          profileStatus: status,
        },
        appUser
      );
      dispatch({ type: "HYDRATE", user: appUser });
    },
    [queryClient]
  );

  const refreshAuth = useCallback(async () => {
    if (hydratePromiseRef.current) {
      return hydratePromiseRef.current;
    }

    const promise = runAuthOperation(async () => {
      const { data } = await browserAuthService.getSession();
      await hydrateSession(data?.session ?? null, () => false);
    });

    hydratePromiseRef.current = promise;
    try {
      await promise;
    } finally {
      if (hydratePromiseRef.current === promise) {
        hydratePromiseRef.current = null;
      }
    }
  }, [hydrateSession]);

  useEffect(() => {
    let cancelled = false;

    const subscription = browserAuthService.onAuthStateChange(async (event, session) => {
      if (cancelled) return;

      if (!session?.user || event === "SIGNED_OUT") {
        adminRef.current = false;
        clearAuthSessionCache();
        dispatch({ type: "SIGN_OUT" });
        return;
      }

      await refreshAuth();
    });

    skipNextPathnameRefreshRef.current = true;
    void refreshAuth();

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [hydrateSession, refreshAuth]);

  useEffect(() => {
    const nextRoute = {
      pathname,
      pathnameWithoutLocale: getPathnameWithoutLocale(nextPathname),
    };

    if (skipNextPathnameRefreshRef.current) {
      skipNextPathnameRefreshRef.current = false;
      previousRouteRef.current = nextRoute;
      return;
    }

    if (isLocaleOnlyNavigation(previousRouteRef.current, nextRoute)) {
      previousRouteRef.current = nextRoute;
      return;
    }

    previousRouteRef.current = nextRoute;
    void refreshAuth();
  }, [nextPathname, pathname, refreshAuth]);

  return (
    <AuthCacheContext.Provider value={{ state, dispatch, refreshAuth, invalidateSession }}>
      {children}
    </AuthCacheContext.Provider>
  );
}
