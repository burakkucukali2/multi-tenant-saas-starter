export type LegalDocumentType = "terms" | "privacy";

export type LegalDocument = {
  id: string;
  type: LegalDocumentType;
  locale: string;
  content: string;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type UpsertLegalDocumentInput = {
  type: LegalDocumentType;
  locale: string;
  content: string;
};
