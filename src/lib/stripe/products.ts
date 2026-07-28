import { stripe } from "@lib/stripe/client";
import type Stripe from "stripe";

export async function createProduct(params: {
  name: string;
  description?: string;
  metadata?: Record<string, string>;
}): Promise<Stripe.Product> {
  return stripe.products.create({
    name: params.name,
    description: params.description,
    metadata: params.metadata ?? {},
  });
}

export async function createPrice(params: {
  productId: string;
  unitAmount: number;
  currency: string;
  interval: "month" | "year";
  metadata?: Record<string, string>;
}): Promise<Stripe.Price> {
  return stripe.prices.create({
    product: params.productId,
    unit_amount: params.unitAmount,
    currency: params.currency,
    recurring: {
      interval: params.interval,
    },
    metadata: params.metadata ?? {},
  });
}

export async function mapPriceIdToPlan(priceId: string): Promise<{
  planSlug: string;
  productId: string;
} | null> {
  const price = await stripe.prices.retrieve(priceId, {
    expand: ["product"],
  });

  const product = price.product as Stripe.Product;

  if (product.deleted) return null;

  return {
    planSlug: product.metadata?.plan_slug ?? "",
    productId: product.id,
  };
}
