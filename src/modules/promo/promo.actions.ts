"use server";

import { createRequestContext } from "@lib/server/context";

import { getPromoCodeService, validatePromoCode } from "./promo.service";
import type { PromoCode, PromoValidationResult } from "./types";

export async function validatePromoCodeAction(
  workspaceSlug: string,
  code: string
): Promise<PromoValidationResult> {
  const { supabase, membership } = await createRequestContext(workspaceSlug);
  return validatePromoCode(supabase, code, membership.workspace.id);
}

export async function getPromoCodeAction(code: string): Promise<PromoCode | null> {
  const { supabase } = await createRequestContext();
  return getPromoCodeService(supabase, code);
}
