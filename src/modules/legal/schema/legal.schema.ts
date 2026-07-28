import { z } from "zod";

import type { LegalDocumentValidationMessages } from "@lib/schemas/validation-messages";

export function buildLegalLocaleSchema(m: Pick<LegalDocumentValidationMessages, "localeRequired">) {
  return z.string().min(1, m.localeRequired);
}

export function buildUpsertLegalDocumentSchema(m: LegalDocumentValidationMessages) {
  return z.object({
    type: z.enum(["terms", "privacy"]),
    locale: buildLegalLocaleSchema(m),
    content: z.string().min(1, m.contentRequired),
  });
}

export type UpsertLegalDocumentSchema = z.infer<ReturnType<typeof buildUpsertLegalDocumentSchema>>;
