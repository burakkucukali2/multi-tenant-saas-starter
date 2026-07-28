import { z } from "zod";

export const listInvoicesSchema = z.object({
  limit: z.number().int().min(1).max(100).default(20),
  startingAfter: z.string().trim().min(1).optional(),
});

export type ListInvoicesInput = z.infer<typeof listInvoicesSchema>;

export const invoiceIdSchema = z.object({
  invoiceId: z.string().trim().min(1),
});

export type InvoiceIdInput = z.infer<typeof invoiceIdSchema>;
