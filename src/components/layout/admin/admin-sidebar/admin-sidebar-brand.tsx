"use client";

import { SidebarToggle } from "@components/layout/sidebar/sidebar-toggle";
import { BrandIcon } from "@components/shared/brand-logo";
import { CollapsedBrand } from "@components/shared/common-sidebar";
import { useTranslations } from "next-intl";

interface AdminSidebarBrandProps {
  open: boolean;
  onToggle: () => void;
}

export function AdminSidebarBrand({ open, onToggle }: AdminSidebarBrandProps) {
  const t = useTranslations("admin.sidebar");

  return (
    <div className="flex h-header shrink-0 items-center border-b border-sidebar-border px-2">
      {open ? (
        <>
          <BrandIcon />
          <div className="ml-2 flex-1 min-w-0">
            <p className="text-sm font-semibold text-sidebar-foreground">{t("brand")}</p>
            <p className="text-xs text-muted-foreground">{t("brandSub")}</p>
          </div>
          <SidebarToggle open={open} onClick={onToggle} />
        </>
      ) : (
        <CollapsedBrand logo={<BrandIcon />} open={open} onToggle={onToggle} />
      )}
    </div>
  );
}
