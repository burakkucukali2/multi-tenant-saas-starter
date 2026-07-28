import type { Plan } from "@modules/billing/types";

import { resolveCTAState } from "../cta-state";

const basePlan = {
  id: "plan-1",
  name: "Pro",
  slug: "pro",
  price_amount: 1000,
  currency: "usd",
} as Plan;

describe("resolveCTAState", () => {
  it("returns current plan state when isCurrent is true", () => {
    const result = resolveCTAState(basePlan, true, true, false, true, true);
    expect(result).toMatchObject({ labelKey: "currentPlan", disabled: true });
  });

  it("returns upgrade state in settings mode", () => {
    const result = resolveCTAState(basePlan, false, true, false, true, true, true, false);
    expect(result).toMatchObject({ labelKey: "upgrade", disabled: false });
  });

  it("returns downgrade scheduled when blocked", () => {
    const result = resolveCTAState(
      basePlan,
      false,
      false,
      false,
      true,
      true,
      false,
      true,
      true,
      "Blocked"
    );
    expect(result).toMatchObject({
      labelKey: "downgradeScheduled",
      disabled: true,
      disabledTitle: "Blocked",
    });
  });

  it("returns getStarted for marketing mode", () => {
    const result = resolveCTAState(basePlan, undefined, true, false, true, false);
    expect(result).toMatchObject({ labelKey: "getStarted", disabled: false, variant: "default" });
  });
});
