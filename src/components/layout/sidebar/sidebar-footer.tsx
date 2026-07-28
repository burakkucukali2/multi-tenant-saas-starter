"use client";

import { Link } from "@/i18n/navigation";
import { ArrowLeftRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";

export function SidebarFooter({ open = true }: { open?: boolean }) {
  const t = useTranslations("sidebar");
  return (
    <div>
      <Link
        href="/workspaces"
        title={!open ? t("switchWorkspace") : undefined}
        className={`flex items-center rounded-lg px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${open ? "gap-2" : "justify-center"}`}
      >
        <ArrowLeftRightIcon className="size-3.5 shrink-0" aria-hidden="true" />
        {open && t("switchWorkspace")}
      </Link>
    </div>
  );
}
