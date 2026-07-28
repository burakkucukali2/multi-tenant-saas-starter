import type { IDatabaseClient } from "@services/interfaces/database";

import type { LegalDocument } from "./types";

export async function getLegalDocument(
  supabase: IDatabaseClient,
  type: string,
  locale: string
): Promise<LegalDocument | null> {
  const { data, error } = await supabase
    .from("legal_documents")
    .select("*")
    .eq("type", type)
    .eq("locale", locale)
    .maybeSingle();
  if (error) throw error;
  return data as LegalDocument | null;
}

export async function getAllLegalDocuments(
  supabase: IDatabaseClient
): Promise<LegalDocument[]> {
  const { data, error } = await supabase
    .from("legal_documents")
    .select("*")
    .order("type")
    .order("locale");
  if (error) throw error;
  return (data ?? []) as LegalDocument[];
}

export async function upsertLegalDocument(
  supabase: IDatabaseClient,
  input: { type: string; locale: string; content: string; updated_by: string }
): Promise<LegalDocument> {
  const { data, error } = await supabase
    .from("legal_documents")
    .upsert(
      {
        type: input.type,
        locale: input.locale,
        content: input.content,
        updated_by: input.updated_by,
      },
      { onConflict: "type,locale" }
    )
    .select()
    .single();
  if (error) throw error;
  return data as LegalDocument;
}
