import type { StatConfig, StatItem } from "@components/features/admin/types";
import { SubscriptionStatus } from "@components/features/admin/types";
import type { StatsViewModel } from "@modules/admin/types";
import {
  Activity,
  AlertTriangle,
  Building2,
  CreditCard,
  Mail,
  Send,
  UserPlus,
  Users,
} from "lucide-react";

export const PRIMARY_STATS_CONFIG: StatConfig[] = [
  {
    id: "total_users",
    title: "Total Users",
    icon: Users,
    getValue: (stats: StatsViewModel) => stats.totalUsers,
  },
  {
    id: "total_workspaces",
    title: "Total Workspaces",
    icon: Building2,
    getValue: (stats: StatsViewModel) => stats.totalWorkspaces,
  },
  {
    id: "active_subs",
    title: "Active Subscriptions",
    icon: CreditCard,
    getValue: (stats: StatsViewModel) => stats.activeSubs,
  },
  {
    id: "past_due",
    title: "Past Due",
    icon: AlertTriangle,
    getValue: (stats: StatsViewModel) => stats.pastDue,
    getDescription: (stats: StatsViewModel) => stats.pastDueLabel,
  },
];

export const SECONDARY_STATS_CONFIG: StatConfig[] = [
  {
    id: "pending_invites",
    title: "Pending Invites",
    icon: Mail,
    getValue: (stats: StatsViewModel) => stats.pendingInvites,
  },
  {
    id: "total_invites_sent",
    title: "Invites Sent",
    icon: Send,
    getValue: (stats: StatsViewModel) => stats.totalInvitesSent,
  },
  {
    id: "total_memberships",
    title: "Total Memberships",
    icon: UserPlus,
    getValue: (stats: StatsViewModel) => stats.totalMemberships,
  },
  {
    id: "avg_memberships",
    title: "Avg Memberships / Workspace",
    icon: Activity,
    getValue: (stats: StatsViewModel) => stats.avgMembershipsPerWorkspace,
  },
];

export function mapStatsToItems(stats: StatsViewModel, config: StatConfig[]): StatItem[] {
  return config.map(c => ({
    id: c.id,
    title: c.title,
    value: c.getValue(stats),
    icon: c.icon,
    description: c.getDescription?.(stats),
  }));
}

export const STATUS_VARIANTS: Record<
  NonNullable<SubscriptionStatus>,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  trialing: "secondary",
  past_due: "destructive",
  canceled: "outline",
  incomplete: "outline",
};
