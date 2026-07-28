"use client";

import type { MouseEvent } from "react";

import { Link } from "@/i18n/navigation";
import { ChevronRightIcon, LoaderCircleIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import type { NavHref } from "@components/shared/sidebar-nav";
import { ROUTES } from "@lib/constants/routes";
import { cn } from "@lib/utils";

interface WorkspaceCardProps {
  id: string;
  name: string;
  slug: string;
  getLinkClickHandler: (
    key: string,
    href: NavHref,
    isCurrentlyActive: boolean
  ) => (event: MouseEvent<HTMLAnchorElement>) => void;
  isNavigatingTo: (key: string) => boolean;
  isNavigationPending: boolean;
}

export function WorkspaceCard({
  name,
  slug,
  getLinkClickHandler,
  isNavigatingTo,
  isNavigationPending,
}: WorkspaceCardProps) {
  const t = useTranslations("workspaces");
  const hrefString = ROUTES.workspace(slug);
  const typedHref = { pathname: "/workspaces/[slug]", params: { slug } } as NavHref;
  const pending = isNavigatingTo(hrefString);
  const blocked = isNavigationPending && !pending;

  return (
    <Link
      href={typedHref as Parameters<typeof Link>[0]["href"]}
      aria-busy={pending}
      aria-disabled={blocked}
      aria-label={t("openWorkspace", { name })}
      onClick={event => {
        if (pending || blocked) {
          event.preventDefault();
          return;
        }
        getLinkClickHandler(hrefString, typedHref, false)(event);
      }}
      className={cn(
        "group relative flex items-center gap-4 rounded-xl border bg-card px-5 py-4 ring-1 ring-foreground/10 transition-all hover:border-foreground/20 hover:shadow-sm active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100",
        pending && "pointer-events-none cursor-wait border-primary/25 ring-primary/15",
        blocked && "pointer-events-none cursor-not-allowed opacity-60"
      )}
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
        {name.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{name}</p>
        <p className="truncate text-xs text-muted-foreground">{slug}</p>
      </div>

      {pending ? (
        <LoaderCircleIcon className="size-4 shrink-0 animate-spin text-primary" aria-hidden />
      ) : (
        <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      )}

      {pending && (
        <>
          <span className="sr-only">{t("switchingWorkspace")}</span>
          <span
            className="pointer-events-none absolute inset-0 rounded-xl bg-card/40 backdrop-blur-[0.5px]"
            aria-hidden
          />
        </>
      )}
    </Link>
  );
}
