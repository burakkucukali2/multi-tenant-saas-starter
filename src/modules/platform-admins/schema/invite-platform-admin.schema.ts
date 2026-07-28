import { z } from "zod";

import { buildEmailSchema, invitablePlatformAdminRoleSchema } from "@lib/schemas/common";
import type { EmailValidationMessages } from "@lib/schemas/validation-messages";

export function buildInvitePlatformAdminSchema(m: EmailValidationMessages) {
  return z.object({
    email: buildEmailSchema(m),
    role: invitablePlatformAdminRoleSchema,
  });
}

export type InvitePlatformAdminInput = z.infer<ReturnType<typeof buildInvitePlatformAdminSchema>>;
