import {
  ACTION_VARIANTS,
  KNOWN_ACTION_KEYS,
} from "@components/features/admin/audit-logs/config";
import { Badge } from "@components/ui/badge";
import { useTranslations } from "next-intl";

export function AuditActionBadge({ action }: { action: string }) {
  const t = useTranslations("admin.auditLog.actionLabels");
  const variant = ACTION_VARIANTS[action] ?? "outline";

  const i18nKey = action.replace(/\./g, "_");
  const label = KNOWN_ACTION_KEYS.has(i18nKey) ? t(i18nKey as Parameters<typeof t>[0]) : action;
  return <Badge variant={variant}>{label}</Badge>;
}
