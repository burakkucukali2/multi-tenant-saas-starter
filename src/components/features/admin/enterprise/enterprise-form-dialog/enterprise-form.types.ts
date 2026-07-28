import type {
  AdminAssignEnterpriseInput,
  AdminUpdateEnterpriseInput,
  EnterpriseSubscriptionWithMeta,
} from "@modules/enterprise/types";

export interface EnterpriseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: EnterpriseSubscriptionWithMeta | null;
  enterprisePlanProductId: string;
  onAssign: (input: AdminAssignEnterpriseInput) => Promise<void>;
  onUpdate: (input: AdminUpdateEnterpriseInput) => Promise<void>;
}
