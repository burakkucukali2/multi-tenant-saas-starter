import { getProjectLocales } from "@modules/admin/admin.repository";
import {
  getAllLegalDocumentsService,
  getLegalDocumentService,
  upsertLegalDocumentService,
} from "@modules/legal/legal.service";
import type { LegalDocument } from "@modules/legal/types";

import { getAllLegalDocuments, getLegalDocument, upsertLegalDocument } from "../legal.repository";

jest.mock("@modules/admin/admin.repository", () => ({
  getProjectLocales: jest.fn(),
}));

jest.mock("@modules/legal/legal.repository", () => ({
  getAllLegalDocuments: jest.fn(),
  getLegalDocument: jest.fn(),
  upsertLegalDocument: jest.fn(),
}));

const mockGetLegalDocument = getLegalDocument as jest.MockedFunction<typeof getLegalDocument>;
const mockGetAllLegalDocuments = getAllLegalDocuments as jest.MockedFunction<
  typeof getAllLegalDocuments
>;
const mockUpsertLegalDocument = upsertLegalDocument as jest.MockedFunction<
  typeof upsertLegalDocument
>;

const mockGetProjectLocales = getProjectLocales as jest.MockedFunction<typeof getProjectLocales>;

const supabase = {} as Parameters<typeof getLegalDocumentService>[0];

const makeDoc = (overrides: Partial<LegalDocument> = {}): LegalDocument => ({
  id: "doc-1",
  type: "terms",
  locale: "en",
  content: "Terms content",
  updated_by: null,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  ...overrides,
});

describe("getLegalDocumentService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns the document when found", async () => {
    const doc = makeDoc();
    mockGetLegalDocument.mockResolvedValueOnce(doc);
    const result = await getLegalDocumentService(supabase, "terms", "en");
    expect(result).toEqual(doc);
    expect(mockGetLegalDocument).toHaveBeenCalledWith(supabase, "terms", "en");
  });

  it("returns null when not found", async () => {
    mockGetLegalDocument.mockResolvedValueOnce(null);
    const result = await getLegalDocumentService(supabase, "terms", "en");
    expect(result).toBeNull();
  });

  it("propagates repository errors", async () => {
    mockGetLegalDocument.mockRejectedValueOnce(new Error("DB error"));
    await expect(getLegalDocumentService(supabase, "terms", "en")).rejects.toThrow("DB error");
  });
});

describe("getAllLegalDocumentsService", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns all documents", async () => {
    const docs = [makeDoc(), makeDoc({ type: "privacy", locale: "tr" })];
    mockGetAllLegalDocuments.mockResolvedValueOnce(docs);
    const result = await getAllLegalDocumentsService(supabase);
    expect(result).toEqual(docs);
  });

  it("propagates repository errors", async () => {
    mockGetAllLegalDocuments.mockRejectedValueOnce(new Error("DB error"));
    await expect(getAllLegalDocumentsService(supabase)).rejects.toThrow("DB error");
  });
});

describe("upsertLegalDocumentService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetProjectLocales.mockResolvedValue([
      { code: "en", label: "English", is_default: true, sort_order: 0 },
      { code: "tr", label: "Türkçe", is_default: false, sort_order: 1 },
    ]);
  });

  const validInput = {
    type: "terms" as const,
    locale: "en",
    content: "Valid content",
    updatedBy: "user-1",
  };

  it("upserts and returns document on success", async () => {
    const doc = makeDoc({ content: "Valid content", updated_by: "user-1" });
    mockUpsertLegalDocument.mockResolvedValueOnce(doc);
    const result = await upsertLegalDocumentService(supabase, validInput);
    expect(result).toEqual(doc);
    expect(mockUpsertLegalDocument).toHaveBeenCalledWith(supabase, {
      type: "terms",
      locale: "en",
      content: "Valid content",
      updated_by: "user-1",
    });
  });

  it("trims content before saving", async () => {
    const doc = makeDoc({ content: "Trimmed content" });
    mockUpsertLegalDocument.mockResolvedValueOnce(doc);
    await upsertLegalDocumentService(supabase, { ...validInput, content: "  Trimmed content  " });
    expect(mockUpsertLegalDocument).toHaveBeenCalledWith(
      supabase,
      expect.objectContaining({ content: "Trimmed content" })
    );
  });

  it("throws when content is empty", async () => {
    await expect(
      upsertLegalDocumentService(supabase, { ...validInput, content: "   " })
    ).rejects.toThrow("Content cannot be empty");
    expect(mockUpsertLegalDocument).not.toHaveBeenCalled();
  });

  it("throws for invalid document type", async () => {
    await expect(
      upsertLegalDocumentService(supabase, { ...validInput, type: "invalid" as "terms" })
    ).rejects.toThrow("Invalid document type");
    expect(mockUpsertLegalDocument).not.toHaveBeenCalled();
  });

  it("throws for invalid locale", async () => {
    await expect(
      upsertLegalDocumentService(supabase, { ...validInput, locale: "de" })
    ).rejects.toThrow("Invalid locale");
    expect(mockUpsertLegalDocument).not.toHaveBeenCalled();
  });

  it("propagates repository errors", async () => {
    mockUpsertLegalDocument.mockRejectedValueOnce(new Error("DB error"));
    await expect(upsertLegalDocumentService(supabase, validInput)).rejects.toThrow("DB error");
  });
});
