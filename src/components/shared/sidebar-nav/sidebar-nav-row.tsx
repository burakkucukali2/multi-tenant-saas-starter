"use client";

import type { ComponentType, MouseEvent } from "react";

import { Link } from "@/i18n/navigation";
import { LoaderCircleIcon } from "lucide-react";

import { cn } from "@lib/utils";
import { sidebarNavItemClassName } from "@components/shared/sidebar-nav/sidebar-nav-item-classes";
import type { NavHref } from "@components/shared/sidebar-nav/use-sidebar-nav-push";

export type SidebarNavRowProps = {
  open: boolean;
  label: string;
  collapsedTitle?: string;
  isActive: boolean;
  isPending: boolean;
  href: NavHref;
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  Icon: ComponentType<{ className?: string }>;
  disabled?: boolean;
};

export function SidebarNavRow({
  open,
  label,
  collapsedTitle,
  isActive,
  isPending,
  href,
  onLinkClick,
  Icon,
  disabled = false,
}: SidebarNavRowProps) {
  const title = !open ? (collapsedTitle ?? label) : undefined;

  if (disabled) {
    return (
      <span
        className={sidebarNavItemClassName(open, "placeholder")}
        title={title}
        aria-disabled="true"
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        {open && label}
      </span>
    );
  }

  if (isActive && !isPending) {
    return (
      <span
        className={sidebarNavItemClassName(open, "active")}
        title={title}
        aria-current="page"
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        {open && label}
      </span>
    );
  }

  const inactiveClass = sidebarNavItemClassName(open, "inactive");

  return (
    <Link
      href={href as Parameters<typeof Link>[0]["href"]}
      onClick={onLinkClick}
      aria-busy={isPending}
      className={cn(inactiveClass, isPending && "pointer-events-none cursor-wait opacity-90")}
      title={title}
    >
      {isPending ? (
        <LoaderCircleIcon className="size-4 shrink-0 animate-spin" aria-hidden />
      ) : (
        <Icon className="size-4 shrink-0" aria-hidden />
      )}
      {open && label}
    </Link>
  );
}
