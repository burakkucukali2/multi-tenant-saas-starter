import { REFERRAL_INFLUENCER_STATS_COLUMNS } from "@components/features/admin/referrals/referrals-table/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";
import type { AdminReferralInfluencerStats } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface ReferralInfluencerStatsProps {
  stats: AdminReferralInfluencerStats[];
}

function formatRevenue(cents: number) {
  return cents > 0 ? `$${(cents / 100).toFixed(2)}` : "—";
}

export function ReferralInfluencerStats({ stats }: ReferralInfluencerStatsProps) {
  const t = useTranslations("admin.referrals.influencerStats");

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
                {REFERRAL_INFLUENCER_STATS_COLUMNS.map(({ key, className }) => (
                  <TableHead key={key} className={className}>
                    {t(`columns.${key}`)}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.map(row => (
                <TableRow key={row.referrer_user_id}>
                  <TableCell className="max-w-48 truncate text-sm">
                    {row.referrer_email ?? row.referrer_user_id}
                  </TableCell>
                  <TableCell className="max-w-36 truncate text-sm text-muted-foreground">
                    {row.referrer_workspace_name ?? "—"}
                  </TableCell>
                  <TableCell className="text-right">{row.total_referrals}</TableCell>
                  <TableCell className="text-right">{row.total_converted}</TableCell>
                  <TableCell className="text-right">{formatRevenue(row.total_revenue)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
