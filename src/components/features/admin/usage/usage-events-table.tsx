"use client";

import {
  EmptyEventsRow,
  UsageEventRow,
} from "@components/features/admin/usage/usage-event-cells";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@components/ui/table";
import type { AdminUsageEvent } from "@modules/admin/types";
import { useTranslations } from "next-intl";

interface UsageEventsTableProps {
  events: AdminUsageEvent[];
}

export function UsageEventsTable({ events }: UsageEventsTableProps) {
  const t = useTranslations("admin.usage");

  const columns = [
    t("columns.when"),
    t("columns.workspace"),
    t("columns.user"),
    t("columns.event"),
    t("columns.metric"),
    t("columns.value"),
    t("columns.eventId"),
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map(col => (
            <TableHead key={col}>{col}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {events.length === 0 ? (
          <EmptyEventsRow colSpan={columns.length} />
        ) : (
          events.map(event => <UsageEventRow key={event.id} event={event} />)
        )}
      </TableBody>
    </Table>
  );
}
