import { getTranslations } from "next-intl/server";

import { cn } from "@lib/utils";

import { AdminListRefreshButton } from "./admin-list-refresh-button";

export async function AdminListTableToolbar({ className }: { className?: string }) {
  const t = await getTranslations("admin.listRefresh");

  return (
    <div
      role="toolbar"
      aria-label={t("toolbarAriaLabel")}
      className={cn(
        "flex flex-wrap items-center justify-end gap-2 border-b border-border bg-muted/50 px-3 py-2.5 sm:px-4",
        className
      )}
    >
      <AdminListRefreshButton variant="toolbar" />
    </div>
  );
}
