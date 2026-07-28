import { colors } from "../tokens/colors";

export type SemanticColors = {
  background: { primary: string; secondary: string; tertiary: string };
  surface: { base: string; elevated: string; overlay: string };
  text: { primary: string; secondary: string; tertiary: string; inverse: string };
  border: { default: string; subtle: string; strong: string };
  interactive: { primary: string; hover: string; active: string };
};

export const lightSemantic: SemanticColors = {
  background: {
    primary: "oklch(0.988 0.004 264)",
    secondary: colors.neutral[50],
    tertiary: colors.neutral[100],
  },
  surface: {
    base: "oklch(1 0 0)",
    elevated: "oklch(1 0 0)",
    overlay: "oklch(1 0 0 / 0.92)",
  },
  text: {
    primary: colors.neutral[900],
    secondary: colors.neutral[600],
    tertiary: colors.neutral[500],
    inverse: colors.neutral[50],
  },
  border: {
    default: colors.neutral[200],
    subtle: colors.neutral[100],
    strong: colors.neutral[300],
  },
  interactive: {
    primary: colors.primary[600],
    hover: colors.primary[700],
    active: colors.primary[800],
  },
};

export const darkSemantic: SemanticColors = {
  background: {
    primary: "oklch(0.13 0.015 264)",
    secondary: "oklch(0.16 0.015 264)",
    tertiary: "oklch(0.19 0.015 264)",
  },
  surface: {
    base: "oklch(0.17 0.015 264)",
    elevated: "oklch(0.2 0.018 264)",
    overlay: "oklch(0.14 0.015 264 / 0.94)",
  },
  text: {
    primary: colors.neutral[50],
    secondary: colors.neutral[400],
    tertiary: colors.neutral[500],
    inverse: colors.neutral[900],
  },
  border: {
    default: "oklch(1 0 0 / 10%)",
    subtle: "oklch(1 0 0 / 6%)",
    strong: "oklch(1 0 0 / 16%)",
  },
  interactive: {
    primary: colors.primary[400],
    hover: colors.primary[300],
    active: colors.primary[200],
  },
};
