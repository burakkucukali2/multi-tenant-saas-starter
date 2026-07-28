import type { StatsViewModel } from "@modules/admin/types";
import type { LucideIcon } from "lucide-react";

export type StatConfig = {
  id: string;
  title: string;
  icon: LucideIcon;
  getValue: (stats: StatsViewModel) => string | number;
  getDescription?: (stats: StatsViewModel) => string;
};

export type StatItem = {
  id: string;
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
};

export type SubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "canceled"
  | "incomplete"
  | null
  | undefined;
