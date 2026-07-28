import type { AdminUsageSummary } from "@modules/admin/types";

export function computeDefaultThreshold(summary: AdminUsageSummary): number {
  const counts = summary.top_workspaces.map(w => Number(w.event_count)).filter(n => n > 0);
  if (counts.length === 0) return 0;
  const sorted = [...counts].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  return Math.max(100, median * 10);
}

export function formatMetricName(metric: string): string {
  return metric.replace(/_/g, " ");
}
