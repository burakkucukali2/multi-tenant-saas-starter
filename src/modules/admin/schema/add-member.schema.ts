import { z } from "zod";

import { buildUuidSchema, nonOwnerRoleSchema } from "@lib/schemas/common";
import type { CommonValidationMessages } from "@lib/schemas/validation-messages";

export function buildAddMemberSchema(m: Pick<CommonValidationMessages, "uuidInvalid">) {
  return z.object({
    userId: buildUuidSchema(m),
    role: nonOwnerRoleSchema,
    reason: z.string().optional(),
  });
}

export type AddMemberInput = z.infer<ReturnType<typeof buildAddMemberSchema>>;
