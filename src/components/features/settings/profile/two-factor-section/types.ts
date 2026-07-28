export interface TwoFactorSectionProps {
  initialEnabled: boolean;
}

export type TwoFactorState =
  | "disabled"
  | "enabling_send"
  | "enabling_verify"
  | "enabled"
  | "disabling_send"
  | "disabling_verify";
