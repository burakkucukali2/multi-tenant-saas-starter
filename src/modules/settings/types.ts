import type { WorkspaceCapabilities } from "@lib/rbac/capabilities";
import type { Role } from "@lib/rbac/types";
import { BillingData } from "@modules/billing/types";
import type { EnterpriseSubscription } from "@modules/enterprise/types";
import type { UsageAggregate, UsagePeriod } from "@modules/usage/types";
import { InviteWithInviter } from "@modules/workspace/invites/invites.types";
import { Member } from "@modules/workspace/types";
import { Workspace } from "@modules/workspace/types";

export type SettingsData = {
  workspace: Workspace;
  currentUserId: string;
  currentUserRole: Role;
  capabilities: WorkspaceCapabilities;
  currentUserFullName: string | null;
  currentUserEmail: string | undefined;
  members: Member[];
  invites: InviteWithInviter[];
  billing: BillingData;
  enterpriseSubscription: EnterpriseSubscription | null;
  usage: { period: UsagePeriod; aggregates: UsageAggregate[] };
  checkoutSuccess: boolean;
  hasPasswordProvider: boolean;
  twoFactorEnabled: boolean;
};
