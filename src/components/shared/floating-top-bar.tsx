"use client";

import { memo } from "react";

import { usePathname } from "@/i18n/navigation";
import { useClientMounted } from "@lib/hooks/use-client-mounted";
import { GlobalTopBar } from "@components/shared/global-top-bar";

export const FloatingTopBar = memo(function FloatingTopBar() {
  const mounted = useClientMounted();
  const pathname = usePathname();
  const isHomepage = pathname === "/";

  if (!mounted || isHomepage) return null;

  return <GlobalTopBar className="fixed top-3 right-4 z-fixed" />;
});
