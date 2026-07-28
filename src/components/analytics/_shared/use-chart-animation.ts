"use client";

import { useEffect, useState } from "react";

export const CHART_MOTION_MS = 360;

export function useChartAnimationActive(durationMs = CHART_MOTION_MS): boolean {
  const [active, setActive] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }
    const timer = window.setTimeout(() => setActive(false), durationMs);
    return () => window.clearTimeout(timer);
  }, [durationMs, reducedMotion]);

  return !reducedMotion && active;
}

export const disableRechartsAnimation = { isAnimationActive: false } as const;

export const subtleRechartsAnimation = (active: boolean) => ({
  isAnimationActive: active,
  animationDuration: 320,
  animationEasing: "ease-out" as const,
});
