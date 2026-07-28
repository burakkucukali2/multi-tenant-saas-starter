export const USAGE_EVENT_TABLE_COLUMNS = [
  "When",
  "Workspace",
  "User",
  "Event",
  "Metric",
  "Value",
  "Event ID",
] as const;

export const USAGE_WINDOW_OPTIONS: { label: string; hours: number | null }[] = [
  { label: "1h", hours: 1 },
  { label: "24h", hours: 24 },
  { label: "7d", hours: 24 * 7 },
  { label: "30d", hours: 24 * 30 },
  { label: "All", hours: null },
];

export const DEFAULT_USAGE_WINDOW = "24h";

/** Convert a window label from the URL into an ISO string (or null for all-time). */
export function resolveWindowSince(windowLabel: string | undefined): string | null {
  const normalised = windowLabel ?? DEFAULT_USAGE_WINDOW;
  const option = USAGE_WINDOW_OPTIONS.find(o => o.label === normalised);
  if (!option || option.hours === null) return null;
  return new Date(Date.now() - option.hours * 60 * 60 * 1000).toISOString();
}

export function windowLabelFrom(windowLabel: string | undefined): string {
  return (
    USAGE_WINDOW_OPTIONS.find(o => o.label === (windowLabel ?? DEFAULT_USAGE_WINDOW))?.label ??
    DEFAULT_USAGE_WINDOW
  );
}
