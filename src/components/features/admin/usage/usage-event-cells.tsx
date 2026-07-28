"use client";

import React from "react";
import { TableCell, TableRow } from "@components/ui/table";
import type { AdminUsageEvent } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";

export function WorkspaceCell({
  name,
  slug,
}: {
  name: string | null;
  slug: string | null;
}) {
  const label = name ?? slug ?? "—";
  return (
    <div className="space-y-0.5">
      <p className="text-sm font-medium">{label}</p>
      {slug && <p className="text-xs text-muted-foreground">{slug}</p>}
    </div>
  );
}

export function UserCell({
  email,
  name,
  systemLabel,
}: {
  email: string | null;
  name: string | null;
  systemLabel: string;
}) {
  if (!email) {
    return <span className="text-sm text-muted-foreground">{systemLabel}</span>;
  }
  return (
    <div className="space-y-0.5">
      <p className="text-sm">{email}</p>
      {name && <p className="text-xs text-muted-foreground">{name}</p>}
    </div>
  );
}

export function EmptyEventsRow({ colSpan }: { colSpan: number }) {
  const t = useTranslations("admin.usage");
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="py-10 text-center text-muted-foreground">
        {t("empty")}
      </TableCell>
    </TableRow>
  );
}

export const UsageEventRow = React.memo(function UsageEventRow({ event }: { event: AdminUsageEvent }) {
  const t = useTranslations("admin.usage");
  const locale = useLocale();
  const formattedDate = new Date(event.created_at).toLocaleString(locale);
  const formattedMetric = event.metric.replace(/_/g, " ");
  const formattedValue = Number(event.value).toLocaleString(locale);

  return (
    <TableRow key={event.id}>
      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
        {formattedDate}
      </TableCell>
      <TableCell>
        <WorkspaceCell name={event.workspace_name} slug={event.workspace_slug} />
      </TableCell>
      <TableCell>
        <UserCell email={event.user_email} name={event.user_name} systemLabel={t("system")} />
      </TableCell>
      <TableCell>
        <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium">{event.event_type}</span>
      </TableCell>
      <TableCell className="text-sm capitalize">{formattedMetric}</TableCell>
      <TableCell className="text-sm tabular-nums">{formattedValue}</TableCell>
      <TableCell className="max-w-56 truncate font-mono text-xs text-muted-foreground">
        {event.event_id}
      </TableCell>
    </TableRow>
  );
});
