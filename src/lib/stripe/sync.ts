import "dotenv/config";

import { stripe } from "@lib/stripe/client";
import { createPrice, createProduct } from "@lib/stripe/products";
import { createServiceRoleDatabaseClient } from "@services/index";
import type { IDatabaseClient } from "@services/interfaces/database";

export type PlanStripeSyncInput = {
  id?: string;
  name: string;
  slug: string;
  description: string | null;
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  price_amount: number | null;
  currency: string;
  interval: "month" | "year";
};

export type PlanStripeCredentials = {
  stripe_product_id: string | null;
  stripe_price_id: string | null;
};

export type SyncPlanOutcome = "synced" | "skipped" | "failed";

export type SyncPlanResult = {
  planId: string;
  slug: string;
  outcome: SyncPlanOutcome;
  message?: string;
};

export type SyncSummary = {
  total: number;
  synced: number;
  skipped: number;
  failed: number;
  results: SyncPlanResult[];
};

const PLAN_SYNC_SELECT =
  "id, name, slug, description, stripe_product_id, stripe_price_id, price_amount, currency, interval";

function stripeMetadataToRecord(
  meta: Record<string, string> | null | undefined
): Record<string, string> {
  if (!meta) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (value != null && value !== "") out[key] = String(value);
  }
  return out;
}

export function hasBillablePrice(
  plan: Pick<PlanStripeSyncInput, "price_amount" | "currency" | "interval">
): boolean {
  return (
    plan.price_amount != null &&
    plan.currency.trim().length > 0 &&
    (plan.interval === "month" || plan.interval === "year")
  );
}

export async function resolvePlanStripeCredentials(
  plan: PlanStripeSyncInput
): Promise<PlanStripeCredentials> {
  if (!hasBillablePrice(plan)) {
    return {
      stripe_product_id: plan.stripe_product_id,
      stripe_price_id: plan.stripe_price_id,
    };
  }

  let stripeProductId = plan.stripe_product_id;
  let stripePriceId = plan.stripe_price_id;

  if (!stripeProductId) {
    const product = await createProduct({
      name: plan.name,
      description: plan.description ?? undefined,
      metadata: {
        ...(plan.id ? { plan_id: plan.id } : {}),
        plan_slug: plan.slug,
      },
    });
    stripeProductId = product.id;
    stripePriceId = null;
  }

  if (stripeProductId && !stripePriceId && plan.price_amount != null) {
    const price = await createPrice({
      productId: stripeProductId,
      unitAmount: plan.price_amount,
      currency: plan.currency,
      interval: plan.interval,
      metadata: {
        ...(plan.id ? { plan_id: plan.id } : {}),
        plan_slug: plan.slug,
      },
    });
    stripePriceId = price.id;
  }

  return {
    stripe_product_id: stripeProductId,
    stripe_price_id: stripePriceId,
  };
}

export async function syncStripeProductAndPriceMetadata(
  plan: PlanStripeSyncInput & PlanStripeCredentials
): Promise<void> {
  if (plan.stripe_product_id) {
    const existing = await stripe.products.retrieve(plan.stripe_product_id);
    const metadata: Record<string, string> = {
      ...stripeMetadataToRecord(existing.metadata),
      ...(plan.id ? { plan_id: plan.id } : {}),
      plan_slug: plan.slug,
    };
    await stripe.products.update(plan.stripe_product_id, {
      name: plan.name,
      description: plan.description ?? undefined,
      metadata,
    });
  }

  if (plan.stripe_price_id) {
    const priceExisting = await stripe.prices.retrieve(plan.stripe_price_id);
    const priceMetadata: Record<string, string> = {
      ...stripeMetadataToRecord(priceExisting.metadata),
      ...(plan.id ? { plan_id: plan.id } : {}),
      plan_slug: plan.slug,
    };
    await stripe.prices.update(plan.stripe_price_id, { metadata: priceMetadata });
  }
}

export async function syncPlanToStripe(
  planId: string,
  supabase: IDatabaseClient = createServiceRoleDatabaseClient()
): Promise<SyncPlanResult> {
  const { data: plan, error } = await supabase
    .from("plans")
    .select(PLAN_SYNC_SELECT)
    .eq("id", planId)
    .single();

  if (error || !plan) {
    throw new Error(`Plan not found: ${planId}`);
  }

  return syncPlanRowToStripe(plan as PlanStripeSyncInput & { id: string }, supabase);
}

async function syncPlanRowToStripe(
  plan: PlanStripeSyncInput & { id: string },
  supabase: IDatabaseClient
): Promise<SyncPlanResult> {
  const baseResult = { planId: plan.id, slug: plan.slug };

  if (!hasBillablePrice(plan)) {
    return {
      ...baseResult,
      outcome: "skipped",
      message: "no billable price",
    };
  }

  const credentials = await resolvePlanStripeCredentials(plan);
  const syncedPlan = { ...plan, ...credentials };

  await syncStripeProductAndPriceMetadata(syncedPlan);

  const idsChanged =
    credentials.stripe_product_id !== plan.stripe_product_id ||
    credentials.stripe_price_id !== plan.stripe_price_id;

  if (idsChanged) {
    const { error: updateError } = await supabase
      .from("plans")
      .update({
        stripe_product_id: credentials.stripe_product_id,
        stripe_price_id: credentials.stripe_price_id,
      })
      .eq("id", plan.id);

    if (updateError) {
      throw new Error(`Failed to update plan with Stripe IDs: ${updateError.message}`);
    }
  }

  const detail = [
    credentials.stripe_product_id ? `product: ${credentials.stripe_product_id}` : null,
    credentials.stripe_price_id ? `price: ${credentials.stripe_price_id}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    ...baseResult,
    outcome: "synced",
    message: detail || undefined,
  };
}

export async function syncAllPlansToStripe(
  supabase: IDatabaseClient = createServiceRoleDatabaseClient()
): Promise<SyncSummary> {
  const { data: plans, error } = await supabase
    .from("plans")
    .select(PLAN_SYNC_SELECT)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to load plans: ${error.message}`);
  }

  const rows = (plans ?? []) as Array<PlanStripeSyncInput & { id: string }>;
  const results: SyncPlanResult[] = [];

  for (let index = 0; index < rows.length; index += 1) {
    const plan = rows[index];
    const position = `[${index + 1}/${rows.length}]`;

    console.log(`${position} Processing plan "${plan.slug}" (${plan.id})...`);

    try {
      const result = await syncPlanRowToStripe(plan, supabase);
      results.push(result);
      logPlanResult(position, result);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const result: SyncPlanResult = {
        planId: plan.id,
        slug: plan.slug,
        outcome: "failed",
        message,
      };
      results.push(result);
      console.error(`${position} Plan "${plan.slug}": failed (${message})`);
    }
  }

  return summarizeSyncResults(results);
}

function logPlanResult(position: string, result: SyncPlanResult): void {
  const suffix = result.message ? ` (${result.message})` : "";
  console.log(`${position} Plan "${result.slug}": ${result.outcome}${suffix}`);
}

function summarizeSyncResults(results: SyncPlanResult[]): SyncSummary {
  return {
    total: results.length,
    synced: results.filter(r => r.outcome === "synced").length,
    skipped: results.filter(r => r.outcome === "skipped").length,
    failed: results.filter(r => r.outcome === "failed").length,
    results,
  };
}

function printSyncSummary(summary: SyncSummary): void {
  console.log("");
  console.log("Stripe plan sync summary");
  console.log(`  Total:   ${summary.total}`);
  console.log(`  Synced:  ${summary.synced}`);
  console.log(`  Skipped: ${summary.skipped}`);
  console.log(`  Failed:  ${summary.failed}`);

  if (summary.failed > 0) {
    console.log("");
    console.log("Failed plans:");
    for (const result of summary.results.filter(r => r.outcome === "failed")) {
      console.log(`  - ${result.slug} (${result.planId}): ${result.message ?? "unknown error"}`);
    }
  }
}

async function runSyncPlansCli(): Promise<void> {
  console.log("Starting Stripe plan sync...");
  const summary = await syncAllPlansToStripe();
  printSyncSummary(summary);
}

const executedDirectly =
  process.argv[1] != null && /[/\\]stripe[/\\]sync\.tsx?$/.test(process.argv[1]);

if (executedDirectly) {
  void runSyncPlansCli().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Fatal error: ${message}`);
    process.exit(1);
  });
}
