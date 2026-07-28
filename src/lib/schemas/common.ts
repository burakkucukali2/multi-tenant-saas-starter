import { z } from "zod";

import type { CommonValidationMessages, EmailValidationMessages } from "./validation-messages";

export function buildEmailSchema(m: EmailValidationMessages) {
  return z.string().min(1, m.emailRequired).check(z.email({ error: m.emailInvalid }));
}

export function buildUuidSchema(m: Pick<CommonValidationMessages, "uuidInvalid">) {
  return z.string().uuid(m.uuidInvalid);
}

export const nonOwnerRoleSchema = z.enum(["admin", "member"]);

export const roleSchema = z.enum(["owner", "admin", "member"]);

export const platformAdminRoleSchema = z.enum([
  "super_admin",
  "platform_admin",
  "platform_viewer",
]);

export const invitablePlatformAdminRoleSchema = z.enum(["platform_admin", "platform_viewer"]);

export function buildSlugSchema(m: Pick<CommonValidationMessages, "slugRequired" | "slugInvalid">) {
  return z
    .string()
    .min(1, m.slugRequired)
    .regex(/^[a-z0-9-]+$/, m.slugInvalid);
}

export const optionalTextSchema = z
  .string()
  .transform(v => v.trim() || null)
  .nullable();

export function buildJsonStringSchema(m: Pick<CommonValidationMessages, "jsonInvalid">) {
  return z.string().refine(
    val => {
      if (!val.trim()) return true;
      try {
        JSON.parse(val);
        return true;
      } catch {
        return false;
      }
    },
    { message: m.jsonInvalid }
  );
}
