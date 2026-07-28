export type TypographyStyle = {
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
  fontWeight: string;
};

export const typography = {
  displayXl: {
    fontSize: "3.5rem",
    lineHeight: "1.05",
    letterSpacing: "-0.04em",
    fontWeight: "600",
  },
  displayLg: {
    fontSize: "2.75rem",
    lineHeight: "1.08",
    letterSpacing: "-0.035em",
    fontWeight: "600",
  },
  displayMd: {
    fontSize: "2.25rem",
    lineHeight: "1.1",
    letterSpacing: "-0.03em",
    fontWeight: "600",
  },
  displaySm: {
    fontSize: "1.75rem",
    lineHeight: "1.15",
    letterSpacing: "-0.025em",
    fontWeight: "600",
  },
  h1: {
    fontSize: "1.5rem",
    lineHeight: "1.25",
    letterSpacing: "-0.02em",
    fontWeight: "600",
  },
  h2: {
    fontSize: "1.25rem",
    lineHeight: "1.3",
    letterSpacing: "-0.015em",
    fontWeight: "600",
  },
  h3: {
    fontSize: "1.125rem",
    lineHeight: "1.35",
    letterSpacing: "-0.01em",
    fontWeight: "600",
  },
  h4: {
    fontSize: "1rem",
    lineHeight: "1.4",
    letterSpacing: "-0.008em",
    fontWeight: "600",
  },
  h5: {
    fontSize: "0.875rem",
    lineHeight: "1.45",
    letterSpacing: "-0.004em",
    fontWeight: "600",
  },
  bodyLarge: {
    fontSize: "1rem",
    lineHeight: "1.6",
    letterSpacing: "0",
    fontWeight: "400",
  },
  body: {
    fontSize: "0.875rem",
    lineHeight: "1.55",
    letterSpacing: "0",
    fontWeight: "400",
  },
  bodySmall: {
    fontSize: "0.8125rem",
    lineHeight: "1.5",
    letterSpacing: "0.005em",
    fontWeight: "400",
  },
  caption: {
    fontSize: "0.75rem",
    lineHeight: "1.45",
    letterSpacing: "0.01em",
    fontWeight: "400",
  },
  label: {
    fontSize: "0.75rem",
    lineHeight: "1.2",
    letterSpacing: "0.04em",
    fontWeight: "500",
  },
} as const satisfies Record<string, TypographyStyle>;

export const fontFamily = {
  sans: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
  mono: "var(--font-geist-mono), ui-monospace, monospace",
} as const;
