"use client";

import { memo } from "react";

import { ChangeLanguageSelector } from "@components/shared/change-language-selector";
import { ThemeToggle } from "@components/shared/theme-toggle";
import { UserSlot } from "@components/shared/user-slot";
import { cn } from "@lib/utils";

interface GlobalTopBarProps {
  className?: string;
  showSignInLink?: boolean;
}

export const GlobalTopBar = memo(function GlobalTopBar({
  className,
  showSignInLink = true,
}: GlobalTopBarProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <ThemeToggle />
      <ChangeLanguageSelector />
      <UserSlot showSignInLink={showSignInLink} />
    </div>
  );
});
