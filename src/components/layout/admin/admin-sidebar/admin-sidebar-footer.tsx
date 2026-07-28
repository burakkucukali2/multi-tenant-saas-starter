import { SignOutButton } from "@components/features/auth/sign-out-button";

interface AdminSidebarFooterProps {
  readonly open: boolean;
}

export function AdminSidebarFooter({ open }: AdminSidebarFooterProps) {
  return (
    <div className="shrink-0 border-t border-sidebar-border px-2 py-2">
      <SignOutButton collapsed={!open} />
    </div>
  );
}
