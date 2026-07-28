"use client";

import { useCallback, useMemo, useState } from "react";
import { Building2Icon, LogOutIcon, ShieldIcon, UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { useAuthCache } from "@/src/auth/use-auth-cache";
import { LOGIN_PATH } from "@/src/auth/invalidate-client-session";
import { usePathname, useRouter } from "@/i18n/navigation";
import { signOut } from "@modules/auth/auth.client";
import type { AppUser } from "@modules/auth/types/app-user";
import { checkIsPlatformAdminAction } from "@modules/auth/auth.actions";
import { checkHasWorkspaceAction } from "@modules/workspace/workspace.action";

import type { UserAvatarMenuProfile, UserMenuItem } from "./user-avatar-menu.types";
import { getUserAvatarFallback, getUserDisplayName, getUserEmail } from "./user-avatar-menu.utils";

export function useUserAvatarMenu(user: AppUser) {
  const router = useRouter();
  const pathname = usePathname();
  const { invalidateSession } = useAuthCache();
  const tNav = useTranslations("nav");
  const tAuth = useTranslations("auth.login");
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setPendingAction(null);
  }

  const profile: UserAvatarMenuProfile = useMemo(
    () => ({
      displayName: getUserDisplayName(user),
      email: getUserEmail(user),
      fallbackLabel: getUserAvatarFallback(user),
    }),
    [user]
  );

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const runMenuAction = useCallback(
    async (id: string, action: () => Promise<void> | void, allowConcurrent = false) => {
      if (pendingAction !== null && !allowConcurrent) {
        return;
      }

      closeMenu();
      setPendingAction(id);

      try {
        await action();
      } catch {
        setPendingAction(null);
      }
    },
    [closeMenu, pendingAction]
  );

  const navigateTo = useCallback(
    (id: string, href: string, push: () => void) => {
      if (pathname === href) {
        closeMenu();
        return;
      }
      void runMenuAction(id, push);
    },
    [closeMenu, pathname, runMenuAction]
  );

  const menuItems = useMemo((): UserMenuItem[] => {
    const items: UserMenuItem[] = [
      {
        id: "profile",
        label: tNav("profile"),
        icon: UserIcon,
        onSelect: () => navigateTo("profile", "/profile", () => router.push("/profile")),
      },
    ];

    if (!user.is_platform_admin) {
      items.push({
        id: "workspaces",
        label: tNav("goToWorkspaces"),
        icon: Building2Icon,
        onSelect: () =>
          runMenuAction("workspaces", async () => {
            const isAdmin = await checkIsPlatformAdminAction();
            if (isAdmin) {
              router.push("/admin");
              return;
            }
            const result = await checkHasWorkspaceAction();
            if (!result.ok) {
              await invalidateSession(LOGIN_PATH);
              return;
            }
            router.push(result.hasWorkspace ? "/workspaces" : "/onboarding");
          }),
      });
    }

    if (user.is_platform_admin) {
      items.push({
        id: "admin",
        label: tNav("goToAdminPanel"),
        icon: ShieldIcon,
        variant: "primary",
        onSelect: () => navigateTo("admin", "/admin", () => router.push("/admin")),
      });
    }

    items.push({
      id: "sign-out",
      label: tAuth("signOut"),
      icon: LogOutIcon,
      allowConcurrent: true,
      separatorBefore: true,
      onSelect: () =>
        runMenuAction(
          "sign-out",
          async () => {
            await signOut();
            window.location.href = "/";
          },
          true
        ),
    });

    return items;
  }, [
    invalidateSession,
    navigateTo,
    router,
    runMenuAction,
    tAuth,
    tNav,
    user.is_platform_admin,
  ]);

  const isActionPending = pendingAction !== null;

  const visibleMenuItems = useMemo(
    () =>
      menuItems.map((item) => ({
        ...item,
        disabled: item.disabled || (isActionPending && !item.allowConcurrent),
      })),
    [isActionPending, menuItems]
  );

  const handleItemSelect = useCallback((item: UserMenuItem) => {
    void item.onSelect();
  }, []);

  return {
    profile,
    menuItems: visibleMenuItems,
    pendingAction,
    menuOpen,
    setMenuOpen,
    handleItemSelect,
  };
}
