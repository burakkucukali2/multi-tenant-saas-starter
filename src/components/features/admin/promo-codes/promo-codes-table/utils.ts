import type { AdminPromoCode } from "@modules/admin/types";

export function formatDiscount(promo: AdminPromoCode): string {
  if (promo.discount_type === "percentage") {
    return `${promo.discount_value}%`;
  }
  return `$${(promo.discount_value / 100).toFixed(2)}`;
}

export function formatExpiry(expiresAt: string | null, neverLabel = "Never"): string {
  if (!expiresAt) return neverLabel;
  return new Date(expiresAt).toLocaleDateString();
}

export function formatRedemptions(promo: AdminPromoCode): string {
  if (promo.max_redemptions !== null) {
    return `${promo.current_redemptions} / ${promo.max_redemptions}`;
  }
  return String(promo.current_redemptions);
}
