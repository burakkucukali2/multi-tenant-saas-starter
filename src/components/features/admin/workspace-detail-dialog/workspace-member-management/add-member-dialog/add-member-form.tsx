"use client";

import {
  ADD_ROLE_OPTIONS,
  FORM_FIELDS,
} from "@components/features/admin/workspace-detail-dialog/workspace-member-management/add-member-dialog/config";
import type { AddMemberFormState } from "@components/features/admin/workspace-detail-dialog/workspace-member-management/add-member-dialog/types";
import { FormActions } from "@components/ui/form-actions";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import { cn } from "@lib/utils";
import { useTranslations } from "next-intl";

interface AddMemberFormProps {
  form: AddMemberFormState;
  loading: boolean;
  error: string | null;
  onFieldChange: <K extends keyof AddMemberFormState>(key: K, value: AddMemberFormState[K]) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export function AddMemberForm({
  form,
  loading,
  error,
  onFieldChange,
  onSubmit,
  onCancel,
}: AddMemberFormProps) {
  const t = useTranslations("admin.workspaceDetailDialog");

  function getFieldLabel(field: (typeof FORM_FIELDS)[number]) {
    const fieldT = t.raw(`addMember.fields`) as Record<string, string>;
    return fieldT[field.key] ?? field.key;
  }

  function getFieldHint(field: (typeof FORM_FIELDS)[number]) {
    if (field.key === "userId") {
      const fieldT = t.raw(`addMember.fields`) as Record<string, string>;
      return fieldT["userIdHint"];
    }
    return undefined;
  }

  function getFieldPlaceholder(field: (typeof FORM_FIELDS)[number]) {
    const fieldT = t.raw(`addMember.fields`) as Record<string, string>;
    if (field.key === "userId") return fieldT["userIdPlaceholder"] ?? "";
    if (field.key === "reason") return fieldT["reasonPlaceholder"] ?? "";
    return "";
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {FORM_FIELDS.map(field => (
        <div key={field.key} className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            {getFieldLabel(field)}
            {field.optional && <span className="font-normal"> {t("addMember.fields.optional")}</span>}
          </label>

          {field.type === "input" && (
            <>
              <Input
                value={form[field.key] as string}
                onChange={e => onFieldChange(field.key, e.target.value)}
                placeholder={getFieldPlaceholder(field)}
                disabled={loading}
                autoFocus={field.key === "userId"}
              />
              {getFieldHint(field) && (
                <p className="text-xs text-muted-foreground">{getFieldHint(field)}</p>
              )}
            </>
          )}

          {field.type === "select" && (
            <select
              value={form[field.key] as string}
              onChange={e =>
                onFieldChange(field.key, e.target.value as AddMemberFormState[typeof field.key])
              }
              disabled={loading}
              className={cn(
                "w-full rounded-md border border-border bg-background px-3 py-2 text-sm",
                "focus:outline-none focus:ring-1 focus:ring-ring",
                "disabled:cursor-not-allowed disabled:opacity-50"
              )}
            >
              {ADD_ROLE_OPTIONS.map(opt => {
                const roles = t.raw("addMember.roles") as Record<string, string>;
                return (
                  <option key={opt.value} value={opt.value}>
                    {roles[opt.value] ?? opt.label}
                  </option>
                );
              })}
            </select>
          )}

          {field.type === "textarea" && (
            <Textarea
              value={form[field.key] as string}
              onChange={e => onFieldChange(field.key, e.target.value)}
              placeholder={getFieldPlaceholder(field)}
              rows={2}
              className="resize-none"
              disabled={loading}
            />
          )}
        </div>
      ))}

      {error && <p className="text-xs text-destructive">{error}</p>}

      <FormActions
        loading={loading}
        onSubmit={() => form.userId.trim() && onSubmit({ preventDefault: () => {} } as React.FormEvent)}
        onCancel={onCancel}
        submitText={t("addMember.addMember")}
        loadingText={t("addMember.adding")}
      />
    </form>
  );
}
