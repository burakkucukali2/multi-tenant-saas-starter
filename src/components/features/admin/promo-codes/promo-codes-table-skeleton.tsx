import { Skeleton } from "@components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";

const PROMO_CODES_COLUMNS = [
  "Code",
  "Discount",
  "Redemptions",
  "Expires",
  "Status",
  "Referral Owner",
  "Stripe Coupon",
  "",
] as const;

const ROW_COUNT = 10;

export function PromoCodesTableSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {PROMO_CODES_COLUMNS.map((col, i) => (
            <TableHead key={`${col}-${i}`}>
              {col ? <Skeleton className="h-4 w-16" /> : null}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: ROW_COUNT }).map((_, rowIdx) => (
          <TableRow key={rowIdx}>
            <TableCell>
              <Skeleton className="h-4 w-24 font-mono" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-16" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-12" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-16 rounded-full" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-28 font-mono" />
            </TableCell>
            <TableCell className="text-right">
              <Skeleton className="ml-auto h-8 w-8 rounded-md" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
