"use client";

import { PromoCodeActions } from "@components/features/admin/promo-codes/promo-codes-table/promo-code-actions";
import { CopyButton } from "@components/ui/copy-button";
import { TableCell, TableRow } from "@components/ui/table";
import type { AdminPromoCode } from "@modules/admin/types";
import { useTranslations } from "next-intl";

import { PromoCodeStatusBadge } from "./promo-code-status-badge";
import { formatDiscount, formatExpiry, formatRedemptions } from "./utils";

interface PromoCodeRowProps {
  promo: AdminPromoCode;
  isToggling: boolean;
  onToggle?: (promo: AdminPromoCode) => void;
  onDeleteRequest?: (id: string) => void;
  onEdit?: (promo: AdminPromoCode) => void;
}

export function PromoCodeRow({
  promo,
  isToggling,
  onToggle,
  onDeleteRequest,
  onEdit,
}: PromoCodeRowProps) {
  const t = useTranslations("admin.promoCodes.status");
  const discount = formatDiscount(promo);
  const redemptions = formatRedemptions(promo);
  const expiry = formatExpiry(promo.expires_at, t("never"));
  const stripeCoupon = promo.stripe_coupon_id ?? "—";
  const referralOwnerLabel =
    promo.referral_owner?.full_name ??
    promo.referral_owner?.email ??
    (promo.referral_owner_user_id ? promo.referral_owner_user_id.slice(0, 8) + "…" : "—");
  const referralOwnerTitle = promo.referral_owner
    ? `${promo.referral_owner.full_name ?? promo.referral_owner.email}`
    : (promo.referral_owner_user_id ?? undefined);

  return (
    <TableRow>
      <TableCell className="font-mono font-medium">
        <span className="flex items-center gap-1.5">
          {promo.code}
          <CopyButton value={promo.code} title="Copy code" />
        </span>
      </TableCell>
      <TableCell>{discount}</TableCell>
      <TableCell>{redemptions}</TableCell>
      <TableCell className="text-sm text-muted-foreground">{expiry}</TableCell>
      <TableCell>
        <PromoCodeStatusBadge isActive={promo.is_active} />
      </TableCell>
      <TableCell className="max-w-28 truncate text-xs" title={referralOwnerTitle}>
        <span className={promo.referral_owner_user_id ? "text-blue-500" : "text-muted-foreground"}>
          {referralOwnerLabel}
        </span>
      </TableCell>
      <TableCell className="max-w-35 truncate font-mono text-xs text-muted-foreground">
        {stripeCoupon}
      </TableCell>
      <TableCell className="text-right">
        <PromoCodeActions
          promo={promo}
          isToggling={isToggling}
          onToggle={onToggle}
          onDeleteRequest={onDeleteRequest}
          onEdit={onEdit}
        />
      </TableCell>
    </TableRow>
  );
}
