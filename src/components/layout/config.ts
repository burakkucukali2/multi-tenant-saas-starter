import type { PlatformCapability } from "@lib/rbac/platform";
import {
  ActivityIcon,
  BarChart3Icon,
  BuildingIcon,
  ClipboardListIcon,
  CreditCardIcon,
  FileTextIcon,
  GitBranchIcon,
  KeyRoundIcon,
  PackageIcon,
  ShieldIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react";
import type { routing } from "@/i18n/routing";

type AllPathnames = keyof (typeof routing)["pathnames"];
type StaticPathname = Exclude<AllPathnames, `${string}[${string}`>;

export const NAV_ITEMS: Array<{
  labelKey: string;
  href: StaticPathname;
  icon: React.ComponentType<{ className?: string }>;
  exact: boolean;
  requiredCapability?: PlatformCapability;
}> = [
  { labelKey: "overview", href: "/admin", icon: BarChart3Icon, exact: true },
  {
    labelKey: "users",
    href: "/admin/users",
    icon: UsersIcon,
    exact: false,
    requiredCapability: "readUsers",
  },
  {
    labelKey: "workspaces",
    href: "/admin/workspaces",
    icon: BuildingIcon,
    exact: false,
    requiredCapability: "readWorkspaces",
  },
  {
    labelKey: "billing",
    href: "/admin/billing",
    icon: CreditCardIcon,
    exact: false,
    requiredCapability: "readBilling",
  },
  {
    labelKey: "enterprise",
    href: "/admin/enterprise",
    icon: KeyRoundIcon,
    exact: false,
    requiredCapability: "readEnterprise",
  },
  {
    labelKey: "plans",
    href: "/admin/plans",
    icon: PackageIcon,
    exact: false,
    requiredCapability: "readPlans",
  },
  {
    labelKey: "promoCodes",
    href: "/admin/promo-codes",
    icon: TagIcon,
    exact: false,
    requiredCapability: "managePromo",
  },
  {
    labelKey: "referrals",
    href: "/admin/referrals",
    icon: GitBranchIcon,
    exact: false,
    requiredCapability: "readReferrals",
  },
  {
    labelKey: "usage",
    href: "/admin/usage",
    icon: ActivityIcon,
    exact: false,
    requiredCapability: "readUsage",
  },
  {
    labelKey: "auditLog",
    href: "/admin/audit-logs",
    icon: ClipboardListIcon,
    exact: false,
    requiredCapability: "readAudit",
  },
  {
    labelKey: "platformAdmins",
    href: "/admin/platform-admins",
    icon: ShieldIcon,
    exact: false,
    requiredCapability: "inviteAdmins",
  },
  {
    labelKey: "legal",
    href: "/admin/legal",
    icon: FileTextIcon,
    exact: false,
    requiredCapability: "manageSettings",
  },
];
