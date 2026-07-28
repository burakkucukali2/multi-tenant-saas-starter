"use client";

import { useState } from "react";

import { trackEvent } from "@lib/analytics";
import { toast } from "@lib/toast";
import {
  createCheckoutSessionAction,
  validatePromoCodeAction,
} from "@modules/billing/billing.actions";
import type { AppliedPromo } from "@modules/billing/types";

export type { AppliedPromo };

interface UseCheckoutOptions {
  workspaceId: string;
  billingInterval?: "month" | "year";
}

export function useCheckout({ workspaceId, billingInterval = "month" }: UseCheckoutOptions) {
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [promoCode, setPromoCode] = useState("");
  const [promoValidating, setPromoValidating] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);

  async function applyPromoCode(): Promise<void> {
    const trimmed = promoCode.trim().toUpperCase();
    if (!trimmed) return;

    setPromoValidating(true);
    setPromoError(null);
    setAppliedPromo(null);

    try {
      const result = await validatePromoCodeAction(workspaceId, trimmed);
      if (result.valid) {
        setAppliedPromo(result.promo);
        toast.success(`Promo code applied — ${result.promo.discountLabel}`, { id: "promo-apply" });
        trackEvent("promo_code_applied", { code: trimmed, discount: result.promo.discountLabel });
      } else {
        setPromoError(result.reason);
        toast.error(result.reason, { id: "promo-apply" });
        trackEvent("promo_code_failed", { code: trimmed, reason: result.reason });
      }
    } catch {
      const msg = "Could not validate promo code. Please try again.";
      setPromoError(msg);
      toast.error(msg, { id: "promo-apply" });
    } finally {
      setPromoValidating(false);
    }
  }

  function removePromoCode(): void {
    setPromoCode("");
    setAppliedPromo(null);
    setPromoError(null);
  }

  async function startCheckout(planId: string): Promise<void> {
    setLoadingPlanId(planId);
    setCheckoutError(null);
    trackEvent("checkout_started", {
      planId,
      promoCode: appliedPromo?.code ?? null,
      billingInterval,
    });

    try {
      const { url } = await createCheckoutSessionAction(
        workspaceId,
        planId,
        appliedPromo?.code,
        billingInterval
      );
      window.location.href = url;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to start checkout.";
      setCheckoutError(message);
      toast.error(message, { id: "checkout-error" });
      trackEvent("checkout_error", { planId, error: message });
    } finally {
      setLoadingPlanId(null);
    }
  }

  return {
    loadingPlanId,
    checkoutError,
    promoCode,
    setPromoCode,
    promoValidating,
    promoError,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    startCheckout,
  };
}
