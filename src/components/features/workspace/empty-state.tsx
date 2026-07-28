"use client";

import { Button } from "@components/ui/button";
import { Card, CardContent } from "@components/ui/card";
import {
  emptyStateDescriptionClass,
  emptyStateIconClass,
  emptyStateTitleClass,
} from "@design-system/components/empty-state";
import { useTranslations } from "next-intl";

export function EmptyState() {
  const t = useTranslations("dashboard.emptyProjects");

  return (
    <Card className="border-dashed border-border/80 bg-muted/15 shadow-none">
      <CardContent className="py-12 text-center">
        <div className={emptyStateIconClass}>
          <svg
            className="size-6 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"
            />
          </svg>
        </div>
        <p className={emptyStateTitleClass}>{t("title")}</p>
        <p className={emptyStateDescriptionClass}>{t("description")}</p>
        <div className="mt-4">
          <Button type="button" size="sm" className="gap-1.5">
            <svg
              className="size-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            {t("createProject")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
