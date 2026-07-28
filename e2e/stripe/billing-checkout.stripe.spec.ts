import { expect, test } from "../fixtures";
import { VALIDATION_WORKSPACE_SLUGS } from "../support/personas";
import { workspaceSubscriptionPath } from "../support/routes";

const hasStripeEnv = Boolean(
  process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET
);

test.describe("billing stripe @stripe @billing @slow", () => {
  test.skip(!hasStripeEnv, "Requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET");

  test(
    "owner — subscription page loads in Stripe-enabled environment",
    { tag: ["@stripe", "@billing", "@slow"] },
    async ({ ownerAPage }) => {
      await ownerAPage.goto(workspaceSubscriptionPath(VALIDATION_WORKSPACE_SLUGS.wsA));
      await ownerAPage.waitForLoadState("domcontentloaded");
      await expect(ownerAPage.locator("main").last()).toBeVisible();
    }
  );
});
