"use client";

import { Badge } from "@components/ui/badge";
import { useTranslations } from "next-intl";

export type InviteStatusValue = "pending" | "accepted" | "expired" | "revoked";

const STATUS_VARIANT: Record<
  InviteStatusValue,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  accepted: "default",
  expired: "outline",
  revoked: "destructive",
};

interface InviteStatusProps {
  status: InviteStatusValue;
  namespace?: "settings.inviteStatus" | "admin.platformAdmins.inviteStatus";
}

export function InviteStatus({ status, namespace = "settings.inviteStatus" }: InviteStatusProps) {
  const t = useTranslations(namespace);
  return <Badge variant={STATUS_VARIANT[status]}>{t(status)}</Badge>;
}
