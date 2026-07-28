import { z } from "zod";

import type { OnboardingValidationMessages } from "@lib/schemas/validation-messages";

export function buildOnboardingSchema(m: OnboardingValidationMessages) {
  return z.object({
    full_name: z
      .string()
      .min(2, m.fullNameMin)
      .max(100, m.fullNameMax),
    workspace_name: z
      .string()
      .min(2, m.workspaceNameMin)
      .max(100, m.workspaceNameMax),
  });
}

export type OnboardingInput = z.infer<ReturnType<typeof buildOnboardingSchema>>;
export type OnboardingFieldErrors = Partial<Record<keyof OnboardingInput, string>>;
