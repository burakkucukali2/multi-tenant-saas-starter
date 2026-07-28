"use client";

import { useRouter } from "@/i18n/navigation";
import { cn } from "@lib/utils";
import { LoaderCircleIcon, SparklesIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { useSubscription } from "@modules/billing/hooks/useSubscription";
import type { Subscription } from "@modules/billing/types";

interface SidebarUpgradeButtonProps {
  workspaceId: string;
  currentSlug: string;
  initialSubscription: Subscription | null;
  open: boolean;
}

export function SidebarUpgradeButton({
  workspaceId,
  currentSlug,
  initialSubscription,
  open,
}: SidebarUpgradeButtonProps) {
  const t = useTranslations("sidebar");
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const subscription = useSubscription({ workspaceId, initialData: initialSubscription });

  if (subscription !== null) {
    return null;
  }

  function handleClick() {
    setPending(true);
    router.push({
      pathname: "/workspaces/[slug]/settings/billing",
      params: { slug: currentSlug },
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        title={t("upgradePlan")}
        className="mb-1 flex w-full items-center justify-center rounded-lg bg-sidebar-primary py-2 text-sidebar-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="relative size-4 shrink-0">
          <SparklesIcon className="size-4" aria-hidden="true" />
          {pending && (
            <LoaderCircleIcon className="absolute inset-0 size-4 animate-spin" aria-hidden="true" />
          )}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className={cn(
        "mb-1 flex w-full flex-col gap-0.5 overflow-hidden rounded-xl px-3 py-2.5",
        "bg-sidebar-primary text-sidebar-primary-foreground",
        "shadow-md transition-opacity hover:opacity-90",
        "disabled:cursor-not-allowed disabled:opacity-60"
      )}
    >
      <div className="flex items-center gap-2">
        <span className="relative size-3.5 shrink-0">
          <SparklesIcon className="size-3.5" aria-hidden="true" />
          {pending && (
            <LoaderCircleIcon className="absolute inset-0 size-3.5 animate-spin" aria-hidden="true" />
          )}
        </span>
        <span className="text-sm font-semibold">{t("upgradePlan")}</span>
      </div>
      <p className="text-xs opacity-70">{t("upgradePlanSub")}</p>
    </button>
  );
}
