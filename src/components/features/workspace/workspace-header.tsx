"use client";

import { useTranslations } from "next-intl";

export function WorkspaceHeader() {
  const t = useTranslations("workspaces");

  return (
    <div className="mb-10 text-center">
      <div className="mx-auto mb-4 flex size-10 items-center justify-center rounded-xl bg-primary">
        <svg
          className="size-5 text-primary-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">{t("title")}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{t("subtitle")}</p>
    </div>
  );
}
