import { z } from "zod";

import type { PromoCodeValidationMessages } from "@lib/schemas/validation-messages";

export function buildPromoCodeSchema(m: PromoCodeValidationMessages) {
  return z
    .object({
      code: z
        .string()
        .min(1, m.codeRequired)
        .regex(/^[A-Z0-9_-]{3,32}$/i, m.codeFormat)
        .transform(v => v.trim().toUpperCase()),
      discount_type: z.enum(["percentage", "fixed"]),
      discount_value: z
        .number({ error: m.discountValueInvalid })
        .gt(0, m.discountValueGt0),
      max_redemptions: z.number().gt(0, m.maxRedemptionsGt0).nullable(),
      expires_at: z.string().nullable(),
      referral_owner_user_id: z
        .string()
        .transform(v => v.trim() || null)
        .nullable(),
    })
    .superRefine((data, ctx) => {
      if (data.discount_type === "percentage" && data.discount_value > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: m.percentageMax100,
          path: ["discount_value"],
        });
      }
    });
}

export type PromoCodeFormValues = z.input<ReturnType<typeof buildPromoCodeSchema>>;
export type PromoCodeFormOutput = z.output<ReturnType<typeof buildPromoCodeSchema>>;
