"use client";

import { useCallback } from "react";

import { useRouter } from "@/i18n/navigation";
import { getContactSalesUrl } from "@lib/contact-sales-url";
import { trackEvent } from "@lib/analytics";
import { useAuth } from "@modules/auth/hooks/use-auth";
import { getUserDefaultWorkspaceSlugAction } from "@modules/billing/billing.actions";
import type { Plan } from "@modules/billing/types";

export function useMarketingPlanCta(plan: Plan, isEnterprise: boolean) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  return useCallback(async () => {
    if (isEnterprise) {
      const contactSalesUrl = getContactSalesUrl();
      if (contactSalesUrl) {
        window.location.href = contactSalesUrl;
      }
      return;
    }

    trackEvent("pricing_cta_clicked", { plan: plan.name });
    trackEvent("plan_selected", { plan: plan.name });

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    const slug = await getUserDefaultWorkspaceSlugAction();
    if (slug) {
      router.push({ pathname: "/workspaces/[slug]/settings/billing", params: { slug } });
    } else {
      router.push("/login");
    }
  }, [isAuthenticated, isEnterprise, plan.name, router]);
}
