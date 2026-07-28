"use client";

import { Button } from "@components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface AdminPaginationProps {
  total: number;
  pageSize: number;
  currentPage: number;
}

export function AdminPagination({ total, pageSize, currentPage }: AdminPaginationProps) {
  const t = useTranslations("admin.pagination");
  const searchParams = useSearchParams();

  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  const createHref = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    return `?${params.toString()}`;
  };

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, total);

  const navButtons = [
    {
      label: t("prev"),
      page: currentPage - 1,
      disabled: currentPage <= 1,
      icon: <ChevronLeftIcon className="size-4" />,
      iconPosition: "left",
    },
    {
      label: t("next"),
      page: currentPage + 1,
      disabled: currentPage >= totalPages,
      icon: <ChevronRightIcon className="size-4" />,
      iconPosition: "right",
    },
  ] as const;

  return (
    <div className="flex items-center justify-between border-t border-border px-4 py-3">
      <p className="text-sm text-muted-foreground">{t("showing", { start, end, total })}</p>

      <div className="flex items-center gap-2">
        {navButtons.map(({ label, page, disabled, icon, iconPosition }) => (
          <Button key={label} variant="outline" size="sm" asChild disabled={disabled}>
            <Link href={createHref(page)}>
              {iconPosition === "left" && icon}
              {label}
              {iconPosition === "right" && icon}
            </Link>
          </Button>
        ))}

        <span className="text-sm tabular-nums text-muted-foreground">
          {currentPage} / {totalPages}
        </span>
      </div>
    </div>
  );
}
