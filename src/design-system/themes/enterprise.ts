import { colors } from "../tokens/colors";
import { lightSemantic } from "./semantic";

export const enterpriseOverrides = {
  "--container-width": "1200px",
  "--sidebar-width": "220px",
  "--header-height": "64px",
  "--radius-md": "0.375rem",
  "--radius-lg": "0.5rem",
  "--background": "oklch(0.995 0.002 250)",
  "--foreground": colors.neutral[950],
  "--primary": colors.primary[700],
  "--primary-foreground": colors.neutral[50],
  "--border": colors.neutral[300],
  "--border-strong": colors.neutral[400],
  "--muted": colors.neutral[100],
  "--muted-foreground": colors.neutral[700],
  "--sidebar": "oklch(0.99 0.002 250)",
  "--sidebar-accent": colors.neutral[100],
  "--sidebar-accent-foreground": colors.neutral[900],
  "--interactive-primary": colors.primary[700],
  "--interactive-hover": colors.primary[800],
  "--interactive-active": colors.primary[900],
} as const;

export const enterpriseDarkOverrides = {
  "--container-width": "1200px",
  "--sidebar-width": "220px",
  "--header-height": "64px",
  "--radius-md": "0.375rem",
  "--radius-lg": "0.5rem",
  "--background": "oklch(0.12 0.01 250)",
  "--foreground": colors.neutral[100],
  "--primary": colors.primary[500],
  "--border": "oklch(1 0 0 / 14%)",
  "--border-strong": "oklch(1 0 0 / 22%)",
  "--sidebar": "oklch(0.14 0.01 250)",
  "--sidebar-accent": "oklch(0.18 0.012 250)",
} as const;

export const enterpriseTheme = {
  light: enterpriseOverrides,
  dark: enterpriseDarkOverrides,
  semantic: lightSemantic,
} as const;
