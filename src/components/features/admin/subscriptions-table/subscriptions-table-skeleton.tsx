import { Skeleton } from "@components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@components/ui/table";

const SUBSCRIPTIONS_COLUMNS = [
  "Subscription ID",
  "Workspace",
  "Plan",
  "Status",
  "Period End",
  "Stripe Customer",
  "Default Payment Method",
  "Last Failed Invoice",
  "Last Payment Failed",
  "Created",
  "",
] as const;

const ROW_COUNT = 10;

export function SubscriptionsTableSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {SUBSCRIPTIONS_COLUMNS.map((col, i) => (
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
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="size-3" />
              </div>
            </TableCell>
            <TableCell>
              <div className="space-y-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </TableCell>
            <TableCell>
              <div className="space-y-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-20 rounded-full" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-28" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-28" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-28" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-8 w-16 rounded-md" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
