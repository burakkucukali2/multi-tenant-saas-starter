import { z } from "zod";

import {
  buildJsonStringSchema,
  buildSlugSchema,
  optionalTextSchema,
} from "@lib/schemas/common";
import type {
  CommonValidationMessages,
  PlanFormValidationMessages,
} from "@lib/schemas/validation-messages";

const BILLING_MODEL_VALUES = ["seat_based", "usage_based", "credit_based", "tier_based"] as const;
const INTERVAL_VALUES = ["month", "year"] as const;

export function buildPlanFormSchema(
  m: PlanFormValidationMessages,
  common: Pick<CommonValidationMessages, "slugRequired" | "slugInvalid" | "jsonInvalid">
) {
  const jsonStringSchema = buildJsonStringSchema(common);
  const i18nJsonStringMapSchema = z.record(z.string(), jsonStringSchema);

  return z.object({
    name: z.string().min(1, m.nameRequired),
    slug: buildSlugSchema(common),
    description: z.string(),
    name_i18n: z.record(z.string(), z.string()),
    description_i18n: z.record(z.string(), z.string()),
    billing_model: z.enum(BILLING_MODEL_VALUES),
    stripe_product_id: z.string(),
    stripe_price_id: z.string(),
    price_amount: z.string().refine(val => val === "" || /^\d+$/.test(val.trim()), {
      message: m.priceAmountInvalid,
    }),
    currency: z.string().min(1, m.currencyRequired),
    interval: z.enum(INTERVAL_VALUES),
    features: jsonStringSchema.refine(val => val.trim().length > 0, {
      message: m.featuresRequired,
    }),
    limits: jsonStringSchema.refine(val => val.trim().length > 0, {
      message: m.limitsRequired,
    }),
    features_i18n: i18nJsonStringMapSchema,
    limits_i18n: i18nJsonStringMapSchema,
    is_active: z.boolean(),
  });
}

export type PlanFormValues = z.infer<ReturnType<typeof buildPlanFormSchema>>;
export type PlanFormErrors = Partial<Record<keyof PlanFormValues, string>>;

export function buildPlanFormOutputSchema(
  m: PlanFormValidationMessages,
  common: Pick<CommonValidationMessages, "slugRequired" | "slugInvalid" | "jsonInvalid">
) {
  return buildPlanFormSchema(m, common).transform(data => {
    const priceRaw = data.price_amount.trim();

    function parseI18nJsonMap(
      raw: Record<string, string>
    ): Record<string, Record<string, unknown>> | null {
      const result: Record<string, Record<string, unknown>> = {};
      for (const [locale, str] of Object.entries(raw)) {
        if (!str.trim()) continue;
        try {
          result[locale] = JSON.parse(str);
        } catch {
        }
      }
      return Object.keys(result).length > 0 ? result : null;
    }

    return {
      name: data.name.trim(),
      slug: data.slug.trim(),
      description: optionalTextSchema.parse(data.description),
      name_i18n: Object.keys(data.name_i18n).length > 0 ? data.name_i18n : null,
      description_i18n:
        Object.keys(data.description_i18n).length > 0 ? data.description_i18n : null,
      billing_model: data.billing_model,
      stripe_product_id: data.stripe_product_id.trim() || null,
      stripe_price_id: data.stripe_price_id.trim() || null,
      price_amount: priceRaw ? Number(priceRaw) : null,
      currency: data.currency.trim() || "usd",
      interval: data.interval,
      features: JSON.parse(data.features) as Record<string, unknown>,
      limits: JSON.parse(data.limits) as Record<string, unknown>,
      features_i18n: parseI18nJsonMap(data.features_i18n),
      limits_i18n: parseI18nJsonMap(data.limits_i18n),
      is_active: data.is_active,
    };
  });
}

export type PlanFormOutput = z.output<ReturnType<typeof buildPlanFormOutputSchema>>;
