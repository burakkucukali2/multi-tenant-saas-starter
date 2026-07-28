"use client";

import { useTransition } from "react";

import { useRouter } from "@/i18n/navigation";
import { Button } from "@components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@lib/utils";

type AdminListRefreshButtonProps = {
  variant?: "icon" | "toolbar";
};

export function AdminListRefreshButton({ variant = "icon" }: AdminListRefreshButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("admin.listRefresh");
  const isToolbar = variant === "toolbar";

  return (
    <Button
      type="button"
      variant="outline"
      size={isToolbar ? "sm" : "icon-sm"}
      disabled={isPending}
      aria-busy={isPending}
      aria-label={isPending ? t("refreshing") : t("ariaLabel")}
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
      className={cn(
        "shrink-0",
        isToolbar
          ? "gap-1.5 font-medium text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {isPending ? (
        <Loader2
          className={cn("shrink-0 animate-spin", isToolbar ? "size-3.5" : "size-4")}
          aria-hidden
        />
      ) : (
        <RefreshCw className={cn("shrink-0", isToolbar ? "size-3.5" : "size-4")} aria-hidden />
      )}
      {isToolbar ? (
        <span className="min-w-0 truncate">{isPending ? t("refreshing") : t("label")}</span>
      ) : null}
    </Button>
  );
}
