import {
  getReferralByReferredWorkspace,
  insertReferral,
  updateReferralConverted,
} from "@modules/referral/referral.repository";
import type { IDatabaseClient } from "@services/interfaces/database";

import type { CreateReferralParams, MarkReferralConvertedParams, Referral } from "./types";

/**
 * Creates a referral record when a workspace redeems a promo code that has a referral owner.
 * Guards:
 *  - No self-referrals (referrer === referred user)
 *  - Idempotent: silently no-ops if a referral already exists for referred_workspace_id
 *    (UNIQUE constraint on that column; we also check before insert to give a clean return)
 */
export async function createReferral(
  supabase: IDatabaseClient,
  params: CreateReferralParams
): Promise<Referral | null> {
  if (params.referrerUserId === params.referredUserId) {
    console.warn("[referral] Self-referral blocked", { userId: params.referredUserId });
    return null;
  }

  const existing = await getReferralByReferredWorkspace(supabase, params.referredWorkspaceId);
  if (existing) {
    return existing;
  }

  try {
    return await insertReferral(supabase, params);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    // UNIQUE constraint race — another process inserted first; treat as idempotent
    if (msg.includes("unique") || msg.includes("duplicate")) {
      return await getReferralByReferredWorkspace(supabase, params.referredWorkspaceId);
    }
    throw err;
  }
}

/**
 * Marks a referral as converted once a real payment succeeds.
 * Only transitions pending → converted; already-converted referrals are left untouched.
 * Idempotent: safe to call multiple times for the same workspace.
 */
export async function markReferralConverted(
  supabase: IDatabaseClient,
  params: MarkReferralConvertedParams
): Promise<void> {
  await updateReferralConverted(supabase, params.referredWorkspaceId, params.subscriptionId);
}
