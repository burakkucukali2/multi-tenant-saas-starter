"use client";

import { useState } from "react";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import Link from "next/link";

type Workspace = {
  name: string;
  slug: string;
};

export function WorkspaceSwitcher({
  workspaces,
  currentSlug,
}: {
  workspaces: Workspace[];
  currentSlug?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = workspaces.find(w => w.slug === currentSlug) ?? workspaces[0];

  if (!current) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className="group flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        aria-expanded={open}
      >
        <div className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
          {current.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-none text-sidebar-foreground">
            {current.name}
          </p>
        </div>

        <ChevronDownIcon
          className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-aria-expanded:rotate-180"
          aria-hidden="true"
        />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-dropdown"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          <div className="absolute left-0 top-full z-popover mt-1 w-56 rounded-xl border border-border bg-popover p-1 shadow-lg">
            <p className="px-2 pb-1 pt-0.5 text-xs font-medium text-muted-foreground">Workspaces</p>

            {workspaces.map(w => (
              <Link
                key={w.slug}
                href={`/workspaces/${w.slug}`}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-accent ${
                  w.slug === currentSlug
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-foreground"
                }`}
              >
                <div className="flex size-5 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                  {w.name.charAt(0).toUpperCase()}
                </div>
                <span className="flex-1 truncate">{w.name}</span>
                {w.slug === currentSlug && (
                  <CheckIcon className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                )}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
