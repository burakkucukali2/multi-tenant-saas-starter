"use client";

import { memo, useCallback } from "react";

import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@components/ui/dropdown-menu";
import { cn } from "@lib/utils";
import { LoaderCircleIcon } from "lucide-react";

import type { UserMenuItem, UserMenuItemVariant } from "./user-avatar-menu.types";

const menuItemVariantClasses: Record<UserMenuItemVariant, string> = {
  default: "cursor-pointer",
  primary: "cursor-pointer text-primary",
  danger: "cursor-pointer text-destructive focus:text-destructive",
};

const menuItemInteractionClass =
  "transition-[transform,opacity,background-color] duration-[var(--duration-fast)] ease-[var(--ease-standard)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100";

type UserAvatarMenuItemProps = {
  item: UserMenuItem;
  pendingAction: string | null;
  onItemSelect: (item: UserMenuItem) => void;
};

export const UserAvatarMenuItem = memo(function UserAvatarMenuItem({
  item,
  pendingAction,
  onItemSelect,
}: UserAvatarMenuItemProps) {
  const Icon = item.icon;
  const isPending = pendingAction === item.id;

  const handleSelect = useCallback(() => {
    onItemSelect(item);
  }, [item, onItemSelect]);

  return (
    <>
      {item.separatorBefore ? <DropdownMenuSeparator /> : null}
      <DropdownMenuItem
        disabled={item.disabled}
        onSelect={handleSelect}
        aria-busy={isPending}
        className={cn(
          menuItemVariantClasses[item.variant ?? "default"],
          menuItemInteractionClass,
          isPending && "pointer-events-none cursor-wait bg-accent/80 opacity-90"
        )}
      >
        {isPending ? (
          <LoaderCircleIcon className="size-4 animate-spin text-muted-foreground" aria-hidden />
        ) : Icon ? (
          <Icon aria-hidden />
        ) : null}
        {item.label}
      </DropdownMenuItem>
    </>
  );
});
