import { z } from "zod";

import { routing } from "@/i18n/routing";
import type { FullNameValidationMessages } from "@lib/schemas/validation-messages";

export function buildPlatformOnboardingSchema(m: FullNameValidationMessages) {
  return z.object({
    full_name: z.string().trim().min(2, m.fullNameMin).max(100, m.fullNameMax),
    preferred_locale: z.enum(routing.locales).optional(),
  });
}

export type PlatformOnboardingInput = z.infer<ReturnType<typeof buildPlatformOnboardingSchema>>;

export type PlatformOnboardingFieldErrors = Partial<Record<keyof PlatformOnboardingInput, string>>;
