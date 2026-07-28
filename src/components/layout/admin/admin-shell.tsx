"use client";

import { AdminSidebar } from "@components/layout/admin/admin-sidebar";
import { useSidebar } from "@components/layout/sidebar/hooks/useSidebar";
import { SidebarToggle } from "@components/layout/sidebar/sidebar-toggle";

interface AdminShellProps {
  children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const { open, toggle, close } = useSidebar();

  return (
    <div className="flex h-screen bg-background" data-testid="e2e-admin-shell">
      <AdminSidebar open={open} onClose={close} onToggle={toggle} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-header shrink-0 items-center border-b border-border px-3 md:hidden">
          <SidebarToggle onClick={toggle} open={open} />
        </header>
        <main className="flex flex-1 flex-col overflow-auto">{children}</main>
      </div>
    </div>
  );
}
