import type { IDatabaseClient } from "@services/interfaces/database";

import { getProjectLocales } from "@modules/admin/admin.repository";

import { getAllLegalDocuments, getLegalDocument, upsertLegalDocument } from "./legal.repository";
import type { LegalDocument, LegalDocumentType } from "./types";

export async function getLegalDocumentService(
  supabase: IDatabaseClient,
  type: LegalDocumentType,
  locale: string
): Promise<LegalDocument | null> {
  return getLegalDocument(supabase, type, locale);
}

export async function getAllLegalDocumentsService(
  supabase: IDatabaseClient
): Promise<LegalDocument[]> {
  return getAllLegalDocuments(supabase);
}

export async function upsertLegalDocumentService(
  supabase: IDatabaseClient,
  input: { type: LegalDocumentType; locale: string; content: string; updatedBy: string }
): Promise<LegalDocument> {
  const trimmed = input.content.trim();
  if (!trimmed) throw new Error("Content cannot be empty");
  if (!["terms", "privacy"].includes(input.type)) throw new Error("Invalid document type");

  const locales = await getProjectLocales(supabase);
  const validCodes = locales.map(l => l.code);
  if (!validCodes.includes(input.locale)) throw new Error("Invalid locale");

  return upsertLegalDocument(supabase, {
    type: input.type,
    locale: input.locale,
    content: trimmed,
    updated_by: input.updatedBy,
  });
}
