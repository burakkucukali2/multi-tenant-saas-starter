import { z } from "zod";

export function buildForgotPasswordRequestSchema() {
  return z.object({
    email: z.string().trim().email(),
  });
}

export function buildCompletePasswordResetSchema() {
  return z.object({
    token: z.string().min(1),
    password: z.string().min(12),
    confirmPassword: z.string().min(1),
  }).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.issues.push({
        code: "custom",
        message: "confirm_password_mismatch",
        path: ["confirmPassword"],
        input: data.confirmPassword,
      });
    }
  });
}

export type ForgotPasswordRequestInput = z.infer<ReturnType<typeof buildForgotPasswordRequestSchema>>;
export type CompletePasswordResetInput = z.infer<
  ReturnType<typeof buildCompletePasswordResetSchema>
>;
