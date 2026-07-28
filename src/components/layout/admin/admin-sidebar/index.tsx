"use client";

import { CommonSidebar, SIDEBAR_APP_SHELL } from "@components/shared/common-sidebar";

import { AdminSidebarBrand } from "./admin-sidebar-brand";
import { AdminSidebarFooter } from "./admin-sidebar-footer";
import { AdminSidebarNav } from "./admin-sidebar-nav";

interface AdminSidebarProps {
  open: boolean;
  onClose: () => void;
  onToggle: () => void;
}

export function AdminSidebar({ open, onClose, onToggle }: AdminSidebarProps) {
  return (
    <CommonSidebar
      {...SIDEBAR_APP_SHELL}
      open={open}
      showOverlay={open}
      onOverlayClick={onClose}
    >
      <AdminSidebarBrand open={open} onToggle={onToggle} />
      <AdminSidebarNav open={open} />
      <AdminSidebarFooter open={open} />
    </CommonSidebar>
  );
}
