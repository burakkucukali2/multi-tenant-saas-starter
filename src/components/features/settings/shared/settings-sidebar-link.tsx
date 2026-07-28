"use client";

import type { ComponentType, MouseEvent } from "react";

import { Link } from "@/i18n/navigation";
import { LoaderCircleIcon } from "lucide-react";

import { cn } from "@lib/utils";
import type { NavHref } from "@components/shared/sidebar-nav";

type SettingsSidebarLinkProps = {
  label: string;
  href: NavHref;
  isActive: boolean;
  isPending: boolean;
  isDanger: boolean;
  Icon: ComponentType<{ className?: string }>;
  onLinkClick: (event: MouseEvent<HTMLAnchorElement>) => void;
};

export function SettingsSidebarLink({
  label,
  href,
  isActive,
  isPending,
  isDanger,
  Icon,
  onLinkClick,
}: SettingsSidebarLinkProps) {
  if (isActive && !isPending) {
    return (
      <span
        aria-current="page"
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors",
          isDanger ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground"
        )}
      >
        <Icon className="size-4" />
        {label}
      </span>
    );
  }

  return (
    <Link
      href={href as Parameters<typeof Link>[0]["href"]}
      onClick={onLinkClick}
      aria-busy={isPending}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors",
        isPending && "pointer-events-none cursor-wait opacity-90",
        isDanger
          ? "text-destructive/70 hover:bg-destructive/10 hover:text-destructive"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      {isPending ? <LoaderCircleIcon className="size-4 animate-spin" /> : <Icon className="size-4" />}
      {label}
    </Link>
  );
}
