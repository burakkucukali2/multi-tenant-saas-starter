import type { AdminPlanInput } from "@modules/admin/types";

export { BILLING_MODELS, INTERVALS } from "@components/features/admin/plans-table/config";

export const DEFAULT_CURRENCY = "usd";
export const DEFAULT_JSON_STRING = "{}";
export const SLUG_REGEX = /^[a-z0-9-]+$/;

export const DEFAULT_FORM = {
  name: "",
  slug: "",
  description: "",
  name_i18n: {} as Record<string, string>,
  description_i18n: {} as Record<string, string>,
  billing_model: "seat_based" as AdminPlanInput["billing_model"],
  stripe_product_id: "",
  stripe_price_id: "",
  price_amount: "",
  currency: DEFAULT_CURRENCY,
  interval: "month" as AdminPlanInput["interval"],
  features: DEFAULT_JSON_STRING,
  limits: DEFAULT_JSON_STRING,
  features_i18n: {} as Record<string, string>,
  limits_i18n: {} as Record<string, string>,
  is_active: true,
} satisfies Record<string, unknown>;
