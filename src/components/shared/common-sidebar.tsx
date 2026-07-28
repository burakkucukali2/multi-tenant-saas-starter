"use client";

import { SidebarToggle } from "@components/layout/sidebar/sidebar-toggle";
import { appShellSidebar } from "@design-system/layouts/app-shell";
import { cn } from "@lib/utils";

interface CollapsedBrandProps {
  logo: React.ReactNode;
  onToggle: () => void;
  open: boolean;
}

export function CollapsedBrand({ logo, onToggle, open }: CollapsedBrandProps) {
  return (
    <div className="flex w-full flex-col items-center gap-2 pb-2 pt-4">
      {logo}
      <SidebarToggle open={open} onClick={onToggle} />
    </div>
  );
}

export const SIDEBAR_APP_SHELL = appShellSidebar;

interface CommonSidebarProps {
  children: React.ReactNode;
  open?: boolean;
  showOverlay?: boolean;
  onOverlayClick?: () => void;
  containerClassName: string;
  openClassName?: string;
  closedClassName?: string;
  overlayClassName?: string;
}

export function CommonSidebar({
  children,
  open = true,
  showOverlay = false,
  onOverlayClick,
  containerClassName,
  openClassName = "",
  closedClassName = "",
  overlayClassName = "fixed inset-0 z-30 bg-black/30 md:hidden",
}: CommonSidebarProps) {
  return (
    <>
      {showOverlay ? (
        <div
          className={overlayClassName}
          onClick={onOverlayClick}
          aria-hidden="true"
        />
      ) : null}
      <aside className={cn(containerClassName, open ? openClassName : closedClassName)}>
        {children}
      </aside>
    </>
  );
}
