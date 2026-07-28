import {
  LAST_STRIPE_EVENT_AT_KEY,
  getLastStripeEventAt,
  isStaleStripeSubscriptionEvent,
  withStripeEventOrderingMetadata,
} from "@modules/billing/webhook/stripe-webhook-event-ordering";

describe("stripe-webhook-event-ordering", () => {
  it("returns null when no prior event timestamp exists", () => {
    expect(getLastStripeEventAt(null)).toBeNull();
    expect(getLastStripeEventAt({})).toBeNull();
  });

  it("reads numeric and string event timestamps from metadata", () => {
    expect(getLastStripeEventAt({ [LAST_STRIPE_EVENT_AT_KEY]: 1704067200 })).toBe(1704067200);
    expect(getLastStripeEventAt({ [LAST_STRIPE_EVENT_AT_KEY]: "1704067200" })).toBe(1704067200);
  });

  it("treats older events as stale", () => {
    expect(
      isStaleStripeSubscriptionEvent({ [LAST_STRIPE_EVENT_AT_KEY]: 200 }, 150)
    ).toBe(true);
  });

  it("allows same or newer events", () => {
    expect(
      isStaleStripeSubscriptionEvent({ [LAST_STRIPE_EVENT_AT_KEY]: 200 }, 200)
    ).toBe(false);
    expect(
      isStaleStripeSubscriptionEvent({ [LAST_STRIPE_EVENT_AT_KEY]: 200 }, 250)
    ).toBe(false);
  });

  it("merges ordering metadata without dropping existing keys", () => {
    expect(
      withStripeEventOrderingMetadata({ workspace_id: "ws-1" }, 300)
    ).toEqual({
      workspace_id: "ws-1",
      [LAST_STRIPE_EVENT_AT_KEY]: 300,
    });
  });
});
