"use server";

import {
  getAllLegalDocumentsService,
  getLegalDocumentService,
  upsertLegalDocumentService,
} from "@modules/legal/legal.service";
import { createServerDatabaseClient } from "@services/server";

import { createAdminContextWithPermission } from "@lib/server/admin-context";
import { createServiceRoleDatabaseClient } from "@services/index";

import type { LegalDocument, LegalDocumentType } from "./types";

export async function getLegalDocumentAction(
  type: LegalDocumentType,
  locale: string
): Promise<LegalDocument | null> {
  const supabase = await createServerDatabaseClient();
  return getLegalDocumentService(supabase, type, locale);
}

export async function getAllLegalDocumentsAction(): Promise<LegalDocument[]> {
  const supabase = await createServerDatabaseClient();
  return getAllLegalDocumentsService(supabase);
}

export async function upsertLegalDocumentAction(
  type: LegalDocumentType,
  locale: string,
  content: string
): Promise<LegalDocument> {
  const { user } = await createAdminContextWithPermission("settings:manage");
  const serviceSupabase = createServiceRoleDatabaseClient();
  return upsertLegalDocumentService(serviceSupabase, {
    type,
    locale,
    content,
    updatedBy: user.id,
  });
}
