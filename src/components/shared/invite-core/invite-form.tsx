"use client";

import { InviteEmail } from "@components/shared/invite-core/invite-email";

export type InviteFormRoleOption = {
  value: string;
  label: string;
};

interface InviteFormProps {
  email: string;
  role: string;
  emailLabel: string;
  emailPlaceholder: string;
  roleLabel: string;
  roleOptions: InviteFormRoleOption[];
  disabled?: boolean;
  emailError?: string | null;
  onEmailChange: (value: string) => void;
  onRoleChange: (value: string) => void;
}

export function InviteForm({
  email,
  role,
  emailLabel,
  emailPlaceholder,
  roleLabel,
  roleOptions,
  disabled,
  emailError,
  onEmailChange,
  onRoleChange,
}: InviteFormProps) {
  return (
    <div className="space-y-3">
      <InviteEmail
        id="invite-email"
        value={email}
        label={emailLabel}
        placeholder={emailPlaceholder}
        disabled={disabled}
        error={emailError}
        onChange={onEmailChange}
      />
      <div className="space-y-1.5">
        <label htmlFor="invite-role" className="text-sm font-medium">
          {roleLabel}
        </label>
        <select
          id="invite-role"
          value={role}
          onChange={e => onRoleChange(e.target.value)}
          disabled={disabled}
          className="h-8 w-full rounded-lg border border-input bg-background px-2.5 py-1 text-sm text-foreground outline-none scheme-light dark:scheme-dark focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {roleOptions.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
