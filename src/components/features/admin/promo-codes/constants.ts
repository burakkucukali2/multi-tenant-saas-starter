import type { PromoCodeFormValues } from "@modules/admin/schema/promo-code.schema";

export const PROMO_CODE_DEFAULTS: PromoCodeFormValues = {
  code: "",
  discount_type: "percentage",
  discount_value: 10,
  max_redemptions: null,
  expires_at: null,
  referral_owner_user_id: "",
};

export const DISCOUNT_TYPE_OPTIONS = [
  { value: "percentage", label: "Percentage (%)" },
  { value: "fixed", label: "Fixed Amount" },
] as const;
