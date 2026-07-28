import { z } from "zod";

export const OTP_PURPOSES = ["enable_2fa", "disable_2fa", "login"] as const;
export type OtpPurpose = (typeof OTP_PURPOSES)[number];

export type OtpValidationMessages = {
  codeFormat: string;
  emailInvalid: string;
};

export function buildVerifyOtpSchema(m: OtpValidationMessages) {
  return z.object({
    code: z
      .string()
      .min(6, m.codeFormat)
      .max(6, m.codeFormat)
      .regex(/^\d{6}$/, m.codeFormat),
    purpose: z.enum(OTP_PURPOSES),
  });
}

export type VerifyOtpInput = z.infer<ReturnType<typeof buildVerifyOtpSchema>>;

export function buildSendOtpSchema() {
  return z.object({
    purpose: z.enum(OTP_PURPOSES),
  });
}

export type SendOtpInput = z.infer<ReturnType<typeof buildSendOtpSchema>>;

export function buildVerifyLoginOtpSchema(m: OtpValidationMessages) {
  return z.object({
    email: z.string().check(z.email({ error: m.emailInvalid })),
    code: z.string().length(6, m.codeFormat).regex(/^\d{6}$/, m.codeFormat),
  });
}

export type VerifyLoginOtpInput = z.infer<ReturnType<typeof buildVerifyLoginOtpSchema>>;
