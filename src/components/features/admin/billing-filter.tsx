"use client";

import { useTransition } from "react";

import { Button } from "@components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

export function BillingFilter() {
  const t = useTranslations("admin.billing.statusOptions");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const currentStatus = searchParams.get("status") ?? "";

  const statusOptions = [
    { label: t("all"), value: "" },
    { label: t("active"), value: "active" },
    { label: t("trialing"), value: "trialing" },
    { label: t("pastDue"), value: "past_due" },
    { label: t("canceled"), value: "canceled" },
  ];

  function handleSelect(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("status", value);
    } else {
      params.delete("status");
    }
    params.delete("page");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {statusOptions.map(opt => (
        <Button
          key={opt.value}
          variant={currentStatus === opt.value ? "secondary" : "ghost"}
          size="sm"
          onClick={() => handleSelect(opt.value)}
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}
