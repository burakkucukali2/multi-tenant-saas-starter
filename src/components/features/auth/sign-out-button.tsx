"use client";

import { useTranslations } from "next-intl";
import { signOut } from "@modules/auth/auth.client";
import { LogOutIcon } from "lucide-react";

export function SignOutButton({ collapsed = false }: { collapsed?: boolean }) {
  const t = useTranslations("auth.login");

  async function handleSignOut() {
    await signOut();
    window.location.href = "/";
  }

  return (
    <button
      type="button"
      data-testid="e2e-sign-out"
      onClick={handleSignOut}
      title={collapsed ? t("signOut") : undefined}
      className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
    >
      <LogOutIcon className="size-4 shrink-0" aria-hidden="true" />
      {!collapsed && t("signOut")}
    </button>
  );
}
