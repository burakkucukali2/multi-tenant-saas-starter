import { useFormatter } from "next-intl";

import type { SavedPaymentMethod } from "@modules/billing/types";

type PaymentMethodDateFormatter = Pick<ReturnType<typeof useFormatter>, "dateTime">;
const PAYMENT_METHOD_BRAND_LABELS: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  discover: "Discover",
  diners: "Diners Club",
  jcb: "JCB",
  unionpay: "UnionPay",
};

const PAYMENT_METHOD_BRAND_MARKS: Record<string, string> = {
  visa: "VISA",
  mastercard: "MC",
  amex: "AMEX",
  discover: "DISC",
  diners: "DNRS",
  jcb: "JCB",
  unionpay: "UP",
};

export function getPaymentMethodBrandLabel(brand: string): string {
  const normalized = brand.toLowerCase();
  return (
    PAYMENT_METHOD_BRAND_LABELS[normalized] ??
    brand.charAt(0).toUpperCase() + brand.slice(1)
  );
}

export function getPaymentMethodBrandMark(brand: string): string {
  const normalized = brand.toLowerCase();
  if (PAYMENT_METHOD_BRAND_MARKS[normalized]) {
    return PAYMENT_METHOD_BRAND_MARKS[normalized];
  }

  return getPaymentMethodBrandLabel(brand).slice(0, 4).toUpperCase();
}

export function formatPaymentMethodLabel(paymentMethod: SavedPaymentMethod): string {
  return `${getPaymentMethodBrandLabel(paymentMethod.brand)} ****${paymentMethod.last4}`;
}
export function formatPaymentMethodExpiry(
  paymentMethod: SavedPaymentMethod,
  formatter: PaymentMethodDateFormatter
): string {
  const date = new Date(paymentMethod.expYear, paymentMethod.expMonth - 1, 1);
  return formatter.dateTime(date, {
    month: "2-digit",
    year: "2-digit",
  });
}
