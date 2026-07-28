import { AuditActionBadge } from "@components/features/admin/audit-logs/audit-action-badge";
import {
  ACTIONABLE_USER_ACTIONS,
  AUDIT_LOG_COLUMNS,
  type AuditLogColumn,
} from "@components/features/admin/audit-logs/config";
import { Button } from "@components/ui/button";
import { TableCell, TableRow } from "@components/ui/table";
import type { AdminAuditLog } from "@modules/admin/types";
import { useLocale, useTranslations } from "next-intl";

interface AuditLogRowProps {
  log: AdminAuditLog;
  onManageUser?: (userId: string) => void;
}

const renderCell = (
  log: AdminAuditLog,
  column: AuditLogColumn,
  manageLabel: string,
  locale: string,
  onManageUser?: (userId: string) => void
) => {
  switch (column) {
    case "Action":
      return <AuditActionBadge action={log.action} />;
    case "Target":
      return (
        <div className="space-y-0.5">
          <p className="text-sm font-medium">{log.target_label ?? log.target_id}</p>
          <p className="text-xs text-muted-foreground capitalize">{log.target_type}</p>
        </div>
      );
    case "Admin":
      return (
        <div className="space-y-0.5">
          <p className="text-sm">{log.admin_email ?? "—"}</p>
          {log.admin_name && <p className="text-xs text-muted-foreground">{log.admin_name}</p>}
        </div>
      );
    case "Reason":
      return (
        <span className="max-w-48 truncate text-sm text-muted-foreground">{log.reason ?? "—"}</span>
      );
    case "Date":
      return (
        <span className="text-sm text-muted-foreground">
          {new Date(log.created_at).toLocaleString(locale)}
        </span>
      );
    case "":
      if (log.target_type === "user" && ACTIONABLE_USER_ACTIONS.has(log.action)) {
        return (
          <Button variant="ghost" size="sm" onClick={() => onManageUser?.(log.target_id)}>
            {manageLabel}
          </Button>
        );
      }
      return null;
  }
};

export function AuditLogRow({ log, onManageUser }: AuditLogRowProps) {
  const t = useTranslations("admin.auditLog");
  const locale = useLocale();

  return (
    <TableRow>
      {AUDIT_LOG_COLUMNS.map((col, i) => (
        <TableCell key={`${col}-${i}`}>{renderCell(log, col, t("manage"), locale, onManageUser)}</TableCell>
      ))}
    </TableRow>
  );
}
