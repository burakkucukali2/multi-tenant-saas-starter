"use client";

import { useEffect, useRef } from "react";

import { usePathname } from "@/i18n/navigation";
import { motion, useAnimation } from "framer-motion";

function scheduleProgressWork(work: () => void): () => void {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(work, { timeout: 120 });
    return () => cancelIdleCallback(id);
  }

  const id = window.setTimeout(work, 0);
  return () => window.clearTimeout(id);
}

export function NavigationProgress() {
  const pathname = usePathname();
  const controls = useAnimation();
  const prevPathname = useRef(pathname);
  const barRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;

    const bar = barRef.current;

    const cancelScheduled = scheduleProgressWork(() => {
      if (!mountedRef.current) return;

      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];

      if (barRef.current) barRef.current.style.display = "block";

      const runAnimation = () => {
        if (!mountedRef.current) return;
        void controls.set({ scaleX: 0, opacity: 1 });
        void controls.start({ scaleX: 0.85, transition: { duration: 0.2, ease: "easeOut" } });

        const flush = setTimeout(() => {
          if (!mountedRef.current) return;
          void (async () => {
            await controls.start({ scaleX: 1, transition: { duration: 0.12, ease: "easeOut" } });
            if (!mountedRef.current) return;
            await controls.start({ opacity: 0, transition: { duration: 0.18, ease: "easeIn" } });
            if (barRef.current) barRef.current.style.display = "none";
          })();
        }, 320);

        timersRef.current = [flush];
      };

      requestAnimationFrame(runAnimation);
    });

    return () => {
      cancelScheduled();
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      if (bar) bar.style.display = "none";
    };
  }, [pathname, controls]);

  return (
    <div
      ref={barRef}
      style={{ display: "none" }}
      className="pointer-events-none fixed inset-x-0 top-0 z-9999 h-0.5"
    >
      <motion.div
        animate={controls}
        initial={{ scaleX: 0, opacity: 1 }}
        style={{ transformOrigin: "left center", willChange: "transform, opacity" }}
        className="h-full w-full bg-primary"
      />
    </div>
  );
}
