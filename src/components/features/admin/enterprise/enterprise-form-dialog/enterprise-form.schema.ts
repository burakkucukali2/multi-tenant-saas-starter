import { z } from "zod";

import type { EnterpriseFormValidationMessages } from "@lib/schemas/validation-messages";

function parseOverrides(raw: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function buildEnterpriseFormSchema(m: EnterpriseFormValidationMessages) {
  return z.object({
    workspaceId: z.string().optional(),
    subscriptionId: z.string().optional(),
    customPriceMonthly: z.string().optional(),
    customPriceYearly: z.string().optional(),
    currency: z.string().min(1, m.currencyRequired).max(3).toLowerCase(),
    overridesRaw: z.string().refine(val => parseOverrides(val) !== null, {
      message: m.overridesInvalidJson,
    }),
    contractNotes: z.string().optional(),
    reason: z.string().optional(),
  });
}

export type EnterpriseFormValues = z.infer<ReturnType<typeof buildEnterpriseFormSchema>>;
