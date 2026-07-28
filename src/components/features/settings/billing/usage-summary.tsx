"use client";

import { useTranslations } from "next-intl";
import { useUsage } from "@modules/usage/hooks/useUsage";
import type { UsageAggregate, UsagePeriod } from "@modules/usage/types";

interface UsageSummaryProps {
  slug: string;
  workspaceId: string;
  planLimits: Record<string, number>;
  initialUsage: { period: UsagePeriod; aggregates: UsageAggregate[] };
}

export function UsageSummary({ slug, workspaceId, planLimits, initialUsage }: UsageSummaryProps) {
  const t = useTranslations("settings.usage");
  const { aggregates, period, aggregateFor } = useUsage({ slug, workspaceId, initialUsage });

  const metrics = mergeMetricKeys(planLimits, aggregates);
  if (metrics.length === 0) return null;

  return (
    <div className="rounded-lg border border-border p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium">{t("usageThisPeriod")}</h3>
        <p className="text-xs text-muted-foreground">{formatPeriod(period)}</p>
      </div>

      <ul className="space-y-3">
        {metrics.map(metric => {
          const quantity = Number(aggregateFor(metric)?.quantity ?? 0);
          const limit = normaliseLimit(planLimits[metric]);
          const ratio = limit === null ? 0 : Math.min(1, quantity / Math.max(limit, 1));
          const exceeded = limit !== null && quantity >= limit;

          return (
            <li key={metric} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium capitalize">{metric.replace(/_/g, " ")}</span>
                <span className="text-muted-foreground">
                  {quantity.toLocaleString()} / {limit === null ? "∞" : limit.toLocaleString()}
                </span>
              </div>
              {limit !== null && (
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full ${exceeded ? "bg-destructive" : "bg-primary"}`}
                    style={{ width: `${Math.round(ratio * 100)}%` }}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function mergeMetricKeys(limits: Record<string, number>, aggregates: UsageAggregate[]): string[] {
  const set = new Set<string>(Object.keys(limits));
  for (const a of aggregates) set.add(a.metric);
  return Array.from(set).sort();
}

function normaliseLimit(raw: number | undefined): number | null {
  if (raw === undefined || raw === null) return null;
  if (raw === -1) return null;
  return Number(raw);
}

function formatPeriod(period: UsagePeriod): string {
  const start = new Date(period.periodStart);
  const end = new Date(period.periodEnd);
  const fmt = (d: Date) =>
    d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  return `${fmt(start)} – ${fmt(end)}`;
}
