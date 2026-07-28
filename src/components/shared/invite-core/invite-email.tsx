"use client";

import { Input } from "@components/ui/input";

interface InviteEmailProps {
  id: string;
  value: string;
  label: string;
  placeholder: string;
  disabled?: boolean;
  error?: string | null;
  onChange: (value: string) => void;
}

export function InviteEmail({
  id,
  value,
  label,
  placeholder,
  disabled,
  error,
  onChange,
}: InviteEmailProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Input
        id={id}
        type="email"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={!!error}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
