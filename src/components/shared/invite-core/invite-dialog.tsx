"use client";

import { useState } from "react";

import { InviteForm, type InviteFormRoleOption } from "@components/shared/invite-core/invite-form";
import { CommonDialog } from "@components/shared/common-dialog";
import { Button } from "@components/ui/button";
import { UserPlusIcon } from "lucide-react";

interface InviteDialogProps {
  loading: boolean;
  triggerLabel: string;
  title: string;
  description: string;
  emailLabel: string;
  emailPlaceholder: string;
  roleLabel: string;
  sendLabel: string;
  sendingLabel: string;
  roleOptions: InviteFormRoleOption[];
  defaultRole: string;
  onInvite: (email: string, role: string) => Promise<string | null>;
  validate: (email: string, role: string) => string | null;
  triggerTestId?: string;
}

export function InviteDialog({
  loading,
  triggerLabel,
  title,
  description,
  emailLabel,
  emailPlaceholder,
  roleLabel,
  sendLabel,
  sendingLabel,
  roleOptions,
  defaultRole,
  onInvite,
  validate,
  triggerTestId,
}: InviteDialogProps) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(defaultRole);
  const [emailError, setEmailError] = useState<string | null>(null);

  function handleOpenChange(v: boolean) {
    setOpen(v);
    if (!v) {
      setEmail("");
      setRole(defaultRole);
      setEmailError(null);
    }
  }

  async function handleSubmit() {
    const validationError = validate(email, role);
    if (validationError) {
      setEmailError(validationError);
      return;
    }
    setEmailError(null);
    const error = await onInvite(email.trim(), role);
    if (error) return;
    setOpen(false);
    setEmail("");
    setRole(defaultRole);
  }

  return (
    <CommonDialog
      open={open}
      onOpenChange={handleOpenChange}
      trigger={
        <Button size="sm" data-testid={triggerTestId}>
          <UserPlusIcon />
          {triggerLabel}
        </Button>
      }
      title={title}
      description={description}
      showCancelButton={false}
      actions={
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? sendingLabel : sendLabel}
        </Button>
      }
    >
      <InviteForm
        email={email}
        role={role}
        emailLabel={emailLabel}
        emailPlaceholder={emailPlaceholder}
        roleLabel={roleLabel}
        roleOptions={roleOptions}
        disabled={loading}
        emailError={emailError}
        onEmailChange={v => {
          setEmail(v);
          setEmailError(null);
        }}
        onRoleChange={setRole}
      />
    </CommonDialog>
  );
}
