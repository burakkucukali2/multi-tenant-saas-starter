"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useCooldown(initialSeconds: number) {
  const [cooldown, setCooldown] = useState(initialSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialSecondsRef = useRef(initialSeconds);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Starts (or restarts) the countdown. Safe to call imperatively from event handlers.
  const restart = useCallback(() => {
    stop();
    setCooldown(initialSecondsRef.current);
    intervalRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [stop]);

  // Start on mount; subscribe to an external timer — state updates happen
  // inside the setInterval callback, not synchronously in the effect body.
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return stop;
  }, [stop]);

  return { cooldown, restart };
}
