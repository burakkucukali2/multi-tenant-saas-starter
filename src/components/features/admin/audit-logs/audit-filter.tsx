"use client";

import { useTransition } from "react";

import { Button } from "@components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

export function AuditFilter() {
  const t = useTranslations("admin.auditLog.filterOptions");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const currentAction = searchParams.get("action") ?? "";

  const actionFilterOptions = [
    { label: t("all"), value: "" },
    { label: t("ban_user"), value: "ban_user" },
    { label: t("unban_user"), value: "unban_user" },
    { label: t("soft_delete_user"), value: "soft_delete_user" },
    { label: t("restore_user"), value: "restore_user" },
    { label: t("hard_delete_user"), value: "hard_delete_user" },
    { label: t("ban_workspace"), value: "ban_workspace" },
    { label: t("unban_workspace"), value: "unban_workspace" },
    { label: t("delete_workspace"), value: "delete_workspace" },
    { label: t("add_workspace_member"), value: "add_workspace_member" },
    { label: t("remove_workspace_member"), value: "remove_workspace_member" },
    { label: t("change_workspace_member_role"), value: "change_workspace_member_role" },
    { label: t("subscription_cancel_immediately"), value: "subscription.cancel_immediately" },
    { label: t("subscription_cancel_at_period_end"), value: "subscription.cancel_at_period_end" },
    { label: t("subscription_reactivated"), value: "subscription.reactivated" },
  ];

  function handleSelect(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("action", value);
    } else {
      params.delete("action");
    }
    params.delete("page");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {actionFilterOptions.map(opt => (
        <Button
          key={opt.value}
          variant={currentAction === opt.value ? "secondary" : "ghost"}
          size="sm"
          onClick={() => handleSelect(opt.value)}
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}
