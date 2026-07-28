"use client";

import { ReferralStatusBadge } from "@components/features/admin/referrals/referrals-table/referral-status-badge";
import { TableCell, TableRow } from "@components/ui/table";
import type { AdminReferral } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";

interface ReferralRowProps {
  referral: AdminReferral;
}

export function ReferralRow({ referral }: ReferralRowProps) {
  const locale = useLocale();
  const t = useTranslations("admin.referrals.subscriptionStatus");
  const referrerLabel = referral.referrer_email ?? referral.referrer_user_id ?? "—";
  const referredLabel = referral.referred_workspace_name ?? referral.referred_workspace_id ?? "—";
  const subscriptionLabel = referral.subscription_status
    ? t(referral.subscription_status as "active" | "trialing" | "past_due" | "canceled" | "incomplete")
    : "—";
  const createdAt = new Date(referral.created_at).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <TableRow>
      <TableCell className="font-mono font-medium">{referral.promo_code ?? "—"}</TableCell>
      <TableCell className="max-w-48 truncate text-sm text-muted-foreground">
        {referrerLabel}
      </TableCell>
      <TableCell className="max-w-48 truncate text-sm">{referredLabel}</TableCell>
      <TableCell>
        <ReferralStatusBadge status={referral.status} />
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">{subscriptionLabel}</TableCell>
      <TableCell className="text-right text-sm text-muted-foreground">{createdAt}</TableCell>
    </TableRow>
  );
}
