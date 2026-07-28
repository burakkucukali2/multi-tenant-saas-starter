export const SUBSCRIPTIONS_TABLE_COLUMNS = [
  { key: "workspace", label: "Workspace" },
  { key: "plan", label: "Plan" },
  { key: "status", label: "Status" },
  { key: "period_end", label: "Period End" },
  { key: "stripe_customer", label: "Stripe Customer" },
  { key: "created", label: "Created" },
  { key: "actions", label: "" },
] as const;
