export type ColorScaleStep =
  | 50
  | 100
  | 200
  | 300
  | 400
  | 500
  | 600
  | 700
  | 800
  | 900
  | 950;

export type ColorScale = Record<ColorScaleStep, string>;

export type ColorFamily =
  | "primary"
  | "secondary"
  | "accent"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

const SCALE_STEPS: ColorScaleStep[] = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
];

const SCALE_LIGHTNESS: Record<ColorScaleStep, number> = {
  50: 0.98,
  100: 0.96,
  200: 0.92,
  300: 0.86,
  400: 0.74,
  500: 0.62,
  600: 0.52,
  700: 0.44,
  800: 0.36,
  900: 0.28,
  950: 0.2,
};

export function createColorScale(hue: number, chroma: number, neutral = false): ColorScale {
  const entries = SCALE_STEPS.map((step) => {
    const lightness = SCALE_LIGHTNESS[step];
    const stepChroma = neutral ? Math.min(chroma, 0.012 + (1 - lightness) * 0.02) : chroma * (step <= 300 ? 0.35 + step / 1000 : step >= 700 ? 0.85 : 1);
    return [step, `oklch(${lightness.toFixed(3)} ${stepChroma.toFixed(3)} ${hue})`] as const;
  });
  return Object.fromEntries(entries) as ColorScale;
}

export const colors = {
  primary: createColorScale(264, 0.19),
  secondary: createColorScale(250, 0.04, true),
  accent: createColorScale(285, 0.16),
  neutral: createColorScale(260, 0.014, true),
  success: createColorScale(155, 0.14),
  warning: createColorScale(75, 0.14),
  danger: createColorScale(25, 0.18),
  info: createColorScale(230, 0.14),
} as const satisfies Record<ColorFamily, ColorScale>;
