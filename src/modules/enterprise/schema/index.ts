import { z } from "zod";

export const EntitlementOverridesSchema = z.object({
  max_seats: z.number().int().min(-1).optional(),
  max_projects: z.number().int().min(-1).optional(),
  max_storage_gb: z.number().int().min(-1).optional(),
  analytics: z.boolean().optional(),
  sso: z.boolean().optional(),
  audit_logs: z.boolean().optional(),
  priority_support: z.boolean().optional(),
  custom_contracts: z.boolean().optional(),
});

export const AssignEnterpriseSchema = z.object({
  workspaceId: z.string().uuid(),
  subscriptionId: z.string().uuid(),
  customPriceMonthly: z.number().int().positive().nullable(),
  customPriceYearly: z.number().int().positive().nullable(),
  currency: z.string().length(3).default("usd"),
  entitlementOverrides: EntitlementOverridesSchema.default({}),
  contractNotes: z.string().max(2000).nullable(),
  reason: z.string().max(500).optional(),
});

export const UpdateEnterpriseSchema = z.object({
  enterpriseId: z.string().uuid(),
  customPriceMonthly: z.number().int().positive().nullable().optional(),
  customPriceYearly: z.number().int().positive().nullable().optional(),
  entitlementOverrides: EntitlementOverridesSchema.optional(),
  contractNotes: z.string().max(2000).nullable().optional(),
  reason: z.string().max(500).optional(),
});

export const RemoveEnterpriseSchema = z.object({
  enterpriseId: z.string().uuid(),
  reason: z.string().max(500).optional(),
});

export type AssignEnterpriseInput = z.infer<typeof AssignEnterpriseSchema>;
export type UpdateEnterpriseInput = z.infer<typeof UpdateEnterpriseSchema>;
export type RemoveEnterpriseInput = z.infer<typeof RemoveEnterpriseSchema>;
