import { DEFAULT_JSON_STRING } from "@components/features/admin/plan-form-dialog/config";
import type { AdminPlan, AdminPlanInput } from "@modules/admin/types";

export type FormState = {
  name: string;
  slug: string;
  description: string;
  name_i18n: Record<string, string>;
  description_i18n: Record<string, string>;
  billing_model: AdminPlanInput["billing_model"];
  stripe_product_id: string;
  stripe_price_id: string;
  price_amount: string;
  currency: string;
  interval: AdminPlanInput["interval"];
  features: string;
  limits: string;
  features_i18n: Record<string, string>;
  limits_i18n: Record<string, string>;
  is_active: boolean;
};

function safeStringifyJson(value: unknown): string {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return DEFAULT_JSON_STRING;
  }
}

export function planToForm(plan: AdminPlan): FormState {
  const features_i18n: Record<string, string> = {};
  if (plan.features_i18n) {
    for (const [locale, val] of Object.entries(plan.features_i18n)) {
      features_i18n[locale] = safeStringifyJson(val);
    }
  }

  const limits_i18n: Record<string, string> = {};
  if (plan.limits_i18n) {
    for (const [locale, val] of Object.entries(plan.limits_i18n)) {
      limits_i18n[locale] = safeStringifyJson(val);
    }
  }

  return {
    name: plan.name,
    slug: plan.slug,
    description: plan.description ?? "",
    name_i18n: plan.name_i18n ?? {},
    description_i18n: plan.description_i18n ?? {},
    billing_model: plan.billing_model,
    stripe_product_id: plan.stripe_product_id ?? "",
    stripe_price_id: plan.stripe_price_id ?? "",
    price_amount: plan.price_amount !== null ? String(plan.price_amount) : "",
    currency: plan.currency,
    interval: plan.interval,
    features: safeStringifyJson(plan.features),
    limits: safeStringifyJson(plan.limits),
    features_i18n,
    limits_i18n,
    is_active: plan.is_active,
  };
}

