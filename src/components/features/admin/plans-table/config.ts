import type { AdminPlan, AdminPlanInput } from "@modules/admin/types";

export const BILLING_MODEL_LABELS: Record<AdminPlan["billing_model"], string> = {
  seat_based: "Seat-based",
  usage_based: "Usage-based",
  credit_based: "Credit-based",
  tier_based: "Tier-based",
};

export const BILLING_MODELS: { value: AdminPlanInput["billing_model"]; label: string }[] = (
  Object.entries(BILLING_MODEL_LABELS) as [AdminPlanInput["billing_model"], string][]
).map(([value, label]) => ({ value, label }));

export const INTERVALS: { value: AdminPlanInput["interval"]; label: string }[] = [
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

export const PLANS_TABLE_COLUMNS = [
  { label: "Plan" },
  { label: "Description" },
  { label: "Billing Model" },
  { label: "Price" },
  { label: "Status" },
  { label: "", className: "w-20" },
] as const;
