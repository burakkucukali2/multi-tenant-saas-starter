import { z } from "zod";

import { buildEmailSchema, nonOwnerRoleSchema } from "@lib/schemas/common";
import type { EmailValidationMessages } from "@lib/schemas/validation-messages";

export function buildInviteMemberSchema(m: EmailValidationMessages) {
  return z.object({
    email: buildEmailSchema(m),
    role: nonOwnerRoleSchema,
  });
}

export type InviteMemberInput = z.infer<ReturnType<typeof buildInviteMemberSchema>>;
