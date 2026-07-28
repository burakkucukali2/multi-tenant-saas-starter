import {
  REFERRAL_PROMO_STATS_COLUMN_CLASS,
  REFERRAL_PROMO_STATS_COLUMN_KEYS,
  type ReferralPromoStatsColumnKey,
} from "@components/features/admin/referrals/referrals-table/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@components/ui/table";
import type { AdminReferralPromoStats } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface ReferralPromoStatsProps {
  stats: AdminReferralPromoStats[];
}

function getCellValue(row: AdminReferralPromoStats, key: ReferralPromoStatsColumnKey): React.ReactNode {
  switch (key) {
    case "code":
      return <span className="font-mono font-medium">{row.promo_code}</span>;
    case "referrals":
      return row.total_referrals;
    case "converted":
      return row.total_converted;
    case "rate":
      return `${row.conversion_rate}%`;
    case "revenue":
      return row.total_revenue > 0 ? `$${(row.total_revenue / 100).toFixed(2)}` : "—";
  }
}

export function ReferralPromoStats({ stats }: ReferralPromoStatsProps) {
  const t = useTranslations("admin.referrals.promoStats");

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {stats.length === 0 ? (
          <p className="px-6 pb-6 text-sm text-muted-foreground">{t("noData")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {REFERRAL_PROMO_STATS_COLUMN_KEYS.map((key) => (
                  <TableHead key={key} className={REFERRAL_PROMO_STATS_COLUMN_CLASS[key]}>
                    {t(`columns.${key}`)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.map((row) => (
                <TableRow key={row.promo_code_id}>
                  {REFERRAL_PROMO_STATS_COLUMN_KEYS.map((key) => (
                    <TableCell key={key} className={REFERRAL_PROMO_STATS_COLUMN_CLASS[key]}>
                      {getCellValue(row, key)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
