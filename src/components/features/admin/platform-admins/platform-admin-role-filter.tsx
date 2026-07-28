"use client";

import { useTransition } from "react";

import { Button } from "@components/ui/button";
import type { PlatformRole } from "@lib/rbac/platform";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

const FILTER_ROLES: Array<PlatformRole | ""> = [
  "",
  "super_admin",
  "platform_admin",
  "platform_viewer",
];

export function PlatformAdminRoleFilter() {
  const t = useTranslations("admin.platformAdmins.roleFilter");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const currentRole = searchParams.get("role") ?? "";

  function handleSelect(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("role", value);
    } else {
      params.delete("role");
    }
    params.delete("page");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {FILTER_ROLES.map(role => (
        <Button
          key={role || "all"}
          variant={currentRole === role ? "secondary" : "ghost"}
          size="sm"
          onClick={() => handleSelect(role)}
        >
          {role ? t(role) : t("all")}
        </Button>
      ))}
    </div>
  );
}
