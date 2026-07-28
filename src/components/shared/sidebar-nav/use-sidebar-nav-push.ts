"use client";

import { useCallback, useState, type MouseEvent } from "react";

import { usePathname, useRouter } from "@/i18n/navigation";

export type NavHref = Parameters<ReturnType<typeof useRouter>["push"]>[0];

export function isModifiedNavClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

export function useSidebarNavPush() {
  const router = useRouter();
  const pathname = usePathname();
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setPendingKey(null);
  }

  const navigateTo = useCallback(
    (key: string, href: NavHref, isCurrentlyActive: boolean) => {
      if (isCurrentlyActive) {
        return;
      }
      setPendingKey(key);
      router.push(href as Parameters<typeof router.push>[0]);
    },
    [router]
  );

  const getLinkClickHandler = useCallback(
    (key: string, _href: NavHref, isCurrentlyActive: boolean) =>
      (event: MouseEvent<HTMLAnchorElement>) => {
        if (isCurrentlyActive) {
          event.preventDefault();
          return;
        }
        if (isModifiedNavClick(event)) {
          return;
        }
        setPendingKey(key);
      },
    []
  );

  const isNavigatingTo = useCallback(
    (key: string) => pendingKey === key,
    [pendingKey]
  );

  return {
    navigateTo,
    getLinkClickHandler,
    isNavigatingTo,
    isNavigationPending: pendingKey !== null,
  };
}
