"use client";

import { useTransition } from "react";

import { Loader2Icon, ShieldCheckIcon, Trash2Icon } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { cn } from "@lib/utils";

interface UsersFilterProps {
  adminsOnly: boolean;
  includeDeleted: boolean;
}

interface ChipProps {
  active: boolean;
  pending: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  description: string;
  activeClassName: string;
  activeDotClassName: string;
}

function FilterChip({
  active,
  pending,
  onClick,
  icon,
  label,
  description,
  activeClassName,
  activeDotClassName,
}: ChipProps) {
  return (
    <button
      onClick={onClick}
      disabled={pending}
      className={cn(
        "group flex items-center gap-2.5 rounded-full border px-4 py-2 text-sm transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:pointer-events-none",
        active
          ? activeClassName
          : "border-border bg-card text-muted-foreground hover:border-border/80 hover:bg-muted/60 hover:text-foreground"
      )}
      title={description}
    >
      <span
        className={cn(
          "shrink-0 transition-colors",
          active ? "" : "text-muted-foreground group-hover:text-foreground"
        )}
      >
        {pending ? <Loader2Icon className="size-3.5 animate-spin" /> : icon}
      </span>
      <span className="font-medium">{label}</span>
      {active && !pending && (
        <span className={cn("ml-0.5 size-1.5 shrink-0 rounded-full", activeDotClassName)} />
      )}
    </button>
  );
}

export function UsersFilter({ adminsOnly, includeDeleted }: UsersFilterProps) {
  const t = useTranslations("admin.users");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [adminsPending, startAdminsTransition] = useTransition();
  const [deletedPending, startDeletedTransition] = useTransition();

  function toggleAdmins() {
    const params = new URLSearchParams(searchParams.toString());
    if (adminsOnly) {
      params.delete("filter");
    } else {
      params.set("filter", "admins");
      params.delete("page");
    }
    startAdminsTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function toggleDeleted() {
    const params = new URLSearchParams(searchParams.toString());
    if (includeDeleted) {
      params.delete("deleted");
    } else {
      params.set("deleted", "1");
      params.delete("page");
    }
    startDeletedTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterChip
        active={adminsOnly}
        pending={adminsPending}
        onClick={toggleAdmins}
        icon={<ShieldCheckIcon className="size-3.5" />}
        label={t("platformAdmins")}
        description={t("platformAdminsDesc")}
        activeClassName="border-primary/30 bg-primary/10 text-primary"
        activeDotClassName="bg-primary"
      />
      <FilterChip
        active={includeDeleted}
        pending={deletedPending}
        onClick={toggleDeleted}
        icon={<Trash2Icon className="size-3.5" />}
        label={t("showDeleted")}
        description={t("showDeletedDesc")}
        activeClassName="border-amber-400/40 bg-amber-400/10 text-amber-600 dark:text-amber-400"
        activeDotClassName="bg-amber-500"
      />
    </div>
  );
}
