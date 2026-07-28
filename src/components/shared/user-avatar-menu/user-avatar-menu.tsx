"use client";

import { memo } from "react";

import { Avatar, AvatarFallback } from "@components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { cn } from "@lib/utils";
import type { AppUser } from "@modules/auth/types/app-user";
import { ChevronDownIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { useUserAvatarMenu } from "./use-user-avatar-menu";
import { UserAvatarMenuItem } from "./user-avatar-menu-item";

interface UserAvatarMenuProps {
  user: AppUser;
}

export const UserAvatarMenu = memo(function UserAvatarMenu({ user }: UserAvatarMenuProps) {
  const tNav = useTranslations("nav");
  const {
    profile,
    menuItems,
    pendingAction,
    menuOpen,
    setMenuOpen,
    handleItemSelect,
  } = useUserAvatarMenu(user);
  const isNavigating = pendingAction !== null;

  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-busy={isNavigating}
          aria-label={profile.displayName}
          className={cn(
            "group relative flex h-9 max-w-56 cursor-pointer items-center gap-2 rounded-full border border-border/70 bg-background/70 pr-2 pl-1 text-sm shadow-xs transition-[border-color,box-shadow,background-color,opacity] duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:border-border hover:bg-accent/40 hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 max-sm:max-w-none max-sm:gap-0 max-sm:px-1",
            isNavigating && "cursor-wait border-primary/30 bg-accent/30 opacity-95"
          )}
        >
          <Avatar size="sm" aria-hidden="true">
            <AvatarFallback>{profile.fallbackLabel}</AvatarFallback>
          </Avatar>
          <span className="hidden truncate text-foreground sm:inline">{profile.displayName}</span>
          {isNavigating ? (
            <LoaderCircleIcon
              className="size-4 shrink-0 animate-spin text-primary"
              aria-hidden
            />
          ) : (
            <ChevronDownIcon
              className="hidden size-4 shrink-0 text-muted-foreground transition-transform duration-[var(--duration-fast)] group-data-[state=open]:rotate-180 sm:block"
              aria-hidden
            />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="truncate text-foreground">{profile.displayName}</p>
          {profile.email ? (
            <p className="truncate text-[11px] font-normal text-muted-foreground">{profile.email}</p>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {menuItems.map((item) => (
          <UserAvatarMenuItem
            key={item.id}
            item={item}
            pendingAction={pendingAction}
            onItemSelect={handleItemSelect}
          />
        ))}
      </DropdownMenuContent>
      {isNavigating ? (
        <p className="sr-only" aria-live="polite">
          {tNav("menuNavigating")}
        </p>
      ) : null}
    </DropdownMenu>
  );
});
