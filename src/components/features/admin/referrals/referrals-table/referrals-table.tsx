"use client";

import { ReferralsEmptyState } from "@components/features/admin/referrals/referrals-table/empty-state";
import { ReferralRow } from "@components/features/admin/referrals/referrals-table/referral-row";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@components/ui/table";
import type { AdminReferral } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface ReferralsTableProps {
  referrals: AdminReferral[];
}

export function ReferralsTable({ referrals }: ReferralsTableProps) {
  const t = useTranslations("admin.referrals");

  const columns = [
    { label: t("columns.promoCode") },
    { label: t("columns.referrer") },
    { label: t("columns.referredWorkspace") },
    { label: t("columns.status") },
    { label: t("columns.subscription") },
    { label: t("columns.created"), className: "text-right" },
  ];

  if (referrals.length === 0) {
    return <ReferralsEmptyState />;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((col) => (
            <TableHead key={col.label} className={col.className}>
              {col.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {referrals.map((referral) => (
          <ReferralRow key={referral.id} referral={referral} />
        ))}
      </TableBody>
    </Table>
  );
}
