"use client";

import { useTransition } from "react";

import {
  DEFAULT_USAGE_WINDOW,
  USAGE_WINDOW_OPTIONS,
} from "@components/features/admin/usage/config";
import { Button } from "@components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

interface UsageFilterProps {
  metrics: string[];
}

export function UsageFilter({ metrics }: UsageFilterProps) {
  const t = useTranslations("admin.usage.filter");
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const currentMetric = searchParams.get("metric") ?? "";
  const currentWindow = searchParams.get("window") ?? DEFAULT_USAGE_WINDOW;

  function update(mutations: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(mutations)) {
      if (value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page");
    startTransition(() => {
      router.push(`?${params.toString()}`);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {t("window")}
        </span>
        {USAGE_WINDOW_OPTIONS.map(opt => (
          <Button
            key={opt.label}
            variant={currentWindow === opt.label ? "secondary" : "ghost"}
            size="sm"
            onClick={() =>
              update({ window: opt.label === DEFAULT_USAGE_WINDOW ? null : opt.label })
            }
          >
            {t(`windowOptions.${opt.label}`)}
          </Button>
        ))}
      </div>

      {metrics.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("metric")}
          </span>
          <Button
            variant={currentMetric === "" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => update({ metric: null })}
          >
            {t("all")}
          </Button>
          {metrics.map(metric => (
            <Button
              key={metric}
              variant={currentMetric === metric ? "secondary" : "ghost"}
              size="sm"
              onClick={() => update({ metric })}
            >
              {metric}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
