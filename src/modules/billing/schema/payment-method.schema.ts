import { z } from "zod";

import { buildUuidSchema } from "@lib/schemas/common";
import type { CommonValidationMessages } from "@lib/schemas/validation-messages";

type PaymentMethodValidationMessages = Pick<CommonValidationMessages, "uuidInvalid"> & {
  paymentMethodIdInvalid: string;
  invoiceIdInvalid: string;
  setupIntentIdInvalid: string;
};

export function buildPaymentMethodIdSchema(m: PaymentMethodValidationMessages) {
  return z
    .string()
    .trim()
    .min(1, m.paymentMethodIdInvalid)
    .regex(/^pm_[A-Za-z0-9]+$/, m.paymentMethodIdInvalid);
}

export function buildInvoiceIdSchema(m: PaymentMethodValidationMessages) {
  return z
    .string()
    .trim()
    .min(1, m.invoiceIdInvalid)
    .regex(/^in_[A-Za-z0-9]+$/, m.invoiceIdInvalid);
}

export function buildSetDefaultPaymentMethodSchema(m: PaymentMethodValidationMessages) {
  return z.object({
    paymentMethodId: buildPaymentMethodIdSchema(m),
  });
}

export type SetDefaultPaymentMethodInput = z.infer<
  ReturnType<typeof buildSetDefaultPaymentMethodSchema>
>;

export function buildRemovePaymentMethodSchema(m: PaymentMethodValidationMessages) {
  return z.object({
    paymentMethodId: buildPaymentMethodIdSchema(m),
  });
}

export type RemovePaymentMethodInput = z.infer<ReturnType<typeof buildRemovePaymentMethodSchema>>;

export function buildRetryInvoicePaymentSchema(m: PaymentMethodValidationMessages) {
  return z.object({
    invoiceId: buildInvoiceIdSchema(m),
    paymentMethodId: buildPaymentMethodIdSchema(m).optional(),
  });
}

export type RetryInvoicePaymentInput = z.infer<ReturnType<typeof buildRetryInvoicePaymentSchema>>;

export function buildCompleteSetupIntentSchema(m: PaymentMethodValidationMessages) {
  return z.object({
    setupIntentId: z
      .string()
      .trim()
      .min(1, m.setupIntentIdInvalid)
      .regex(/^seti_[A-Za-z0-9]+$/, m.setupIntentIdInvalid),
    setAsDefault: z.boolean().optional(),
  });
}

export type CompleteSetupIntentInput = z.infer<ReturnType<typeof buildCompleteSetupIntentSchema>>;

export function buildUpgradeWithPaymentMethodSchema(
  m: PaymentMethodValidationMessages & Pick<CommonValidationMessages, "uuidInvalid">
) {
  return z.object({
    targetPlanId: buildUuidSchema(m),
    billingInterval: z.enum(["month", "year"]).optional(),
    paymentMethodId: buildPaymentMethodIdSchema(m).optional(),
  });
}

export type UpgradeWithPaymentMethodInput = z.infer<
  ReturnType<typeof buildUpgradeWithPaymentMethodSchema>
>;
