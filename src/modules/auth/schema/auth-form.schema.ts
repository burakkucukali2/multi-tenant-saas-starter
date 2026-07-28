import { z } from "zod";

export interface SigninMessages {
  emailRequired: string;
  emailInvalid: string;
  passwordRequired: string;
}

export interface SignupMessages {
  emailRequired: string;
  emailInvalid: string;
  passwordRequired: string;
  passwordMin: string;
  passwordUppercase: string;
  passwordNumber: string;
  confirmPasswordRequired: string;
  confirmPasswordMatch: string;
}

export function buildSigninSchema(m: SigninMessages) {
  return z.object({
    email: z.string().min(1, m.emailRequired).check(z.email({ error: m.emailInvalid })),
    password: z.string().min(1, m.passwordRequired),
  });
}

export function buildSignupSchema(m: SignupMessages) {
  return z
    .object({
      email: z.string().min(1, m.emailRequired).check(z.email({ error: m.emailInvalid })),
      password: z
        .string()
        .min(1, m.passwordRequired)
        .min(8, m.passwordMin)
        .regex(/[A-Z]/, m.passwordUppercase)
        .regex(/[0-9]/, m.passwordNumber),
      confirmPassword: z.string().min(1, m.confirmPasswordRequired),
    })
    .superRefine((data, ctx) => {
      if (data.password !== data.confirmPassword) {
        ctx.issues.push({
          code: "custom",
          message: m.confirmPasswordMatch,
          path: ["confirmPassword"],
          input: data.confirmPassword,
        });
      }
    });
}

export interface ForgotPasswordMessages {
  emailRequired: string;
  emailInvalid: string;
}

export function buildForgotPasswordSchema(m: ForgotPasswordMessages) {
  return z.object({
    email: z.string().min(1, m.emailRequired).check(z.email({ error: m.emailInvalid })),
  });
}

export type ForgotPasswordInput = z.infer<ReturnType<typeof buildForgotPasswordSchema>>;

export interface ResetPasswordMessages {
  passwordRequired: string;
  passwordMin: string;
  passwordUppercase: string;
  passwordNumber: string;
  confirmPasswordRequired: string;
  confirmPasswordMatch: string;
}

export function buildResetPasswordSchema(m: ResetPasswordMessages) {
  return z
    .object({
      password: z
        .string()
        .min(1, m.passwordRequired)
        .min(12, m.passwordMin)
        .regex(/[A-Z]/, m.passwordUppercase)
        .regex(/[0-9]/, m.passwordNumber),
      confirmPassword: z.string().min(1, m.confirmPasswordRequired),
    })
    .superRefine((data, ctx) => {
      if (data.password !== data.confirmPassword) {
        ctx.issues.push({
          code: "custom",
          message: m.confirmPasswordMatch,
          path: ["confirmPassword"],
          input: data.confirmPassword,
        });
      }
    });
}

export type SigninInput = z.infer<ReturnType<typeof buildSigninSchema>>;
export type SignupInput = z.infer<ReturnType<typeof buildSignupSchema>>;
export type ResetPasswordInput = z.infer<ReturnType<typeof buildResetPasswordSchema>>;
export type AuthFormInput = SigninInput | SignupInput;
