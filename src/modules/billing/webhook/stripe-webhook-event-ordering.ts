export const LAST_STRIPE_EVENT_AT_KEY = "_last_stripe_event_at";

export function getLastStripeEventAt(
  metadata: Record<string, unknown> | null | undefined
): number | null {
  const value = metadata?.[LAST_STRIPE_EVENT_AT_KEY];

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return null;
}

export function isStaleStripeSubscriptionEvent(
  metadata: Record<string, unknown> | null | undefined,
  eventCreatedAt: number
): boolean {
  const lastEventAt = getLastStripeEventAt(metadata);

  if (lastEventAt === null) {
    return false;
  }

  return eventCreatedAt < lastEventAt;
}

export function withStripeEventOrderingMetadata(
  metadata: Record<string, unknown> | null | undefined,
  eventCreatedAt: number
): Record<string, unknown> {
  return {
    ...(metadata ?? {}),
    [LAST_STRIPE_EVENT_AT_KEY]: eventCreatedAt,
  };
}
