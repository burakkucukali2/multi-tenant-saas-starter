"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { ConfirmDestructiveDialog } from "@components/shared/confirm-destructive-dialog";
import { Button } from "@components/ui/button";
import { toast } from "@lib/toast";
import { Trash2Icon } from "lucide-react";
import { useRouter } from "@/i18n/navigation";

interface RemoveMemberDialogProps {
  membershipId: string;
  memberName: string;
  isSelf: boolean;
  isPending: boolean;
  onRemove: (membershipId: string) => Promise<void>;
}

export function RemoveMemberDialog({
  membershipId,
  memberName,
  isSelf,
  isPending,
  onRemove,
}: RemoveMemberDialogProps) {
  const router = useRouter();
  const t = useTranslations("settings.removeDialog");
  const tLeave = useTranslations("workspace.leave");
  const [open, setOpen] = useState(false);

  async function handleConfirm() {
    await onRemove(membershipId);
    if (isSelf) {
      toast.success(tLeave("success"));
      router.push("/workspaces");
    }
  }

  return (
    <ConfirmDestructiveDialog
      open={open}
      onOpenChange={setOpen}
      title={isSelf ? t("leaveTitle") : t("removeTitle")}
      description={
        isSelf
          ? t("leaveDescription")
          : t("removeDescription", { name: memberName })
      }
      confirmLabel={isSelf ? t("leaveConfirm") : t("removeConfirm")}
      pendingLabel={t("removing")}
      isPending={isPending}
      onConfirm={handleConfirm}
      trigger={
        <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive">
          <Trash2Icon />
          <span className="sr-only">{isSelf ? t("leaveTitle") : t("removeTitle")}</span>
        </Button>
      }
    />
  );
}
