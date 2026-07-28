import { getPublicPricingDataAction } from "@modules/billing/billing.actions";
import type { Plan, Subscription } from "@modules/billing/types";

export type PlansResponse = {
  plans: Plan[];
  yearlyDiscountPercentage: number | null;
};

export async function fetchPlans(): Promise<PlansResponse> {
  return getPublicPricingDataAction();
}

export async function fetchSubscription(workspaceId: string): Promise<Subscription | null> {
  const res = await fetch(
    `/api/billing/subscription?workspaceId=${encodeURIComponent(workspaceId)}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("Failed to load subscription");
  const json = await res.json();
  return json.subscription;
}
