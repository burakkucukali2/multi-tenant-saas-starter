"use client";

import { useEffect, useState } from "react";

import { usePathname } from "@/i18n/navigation";

function isMobileViewport(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

export function useSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isMobileViewport()) {
      setOpen(false);
    }
  }

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setOpen(entry.contentRect.width >= 768);
    });
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "b") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return {
    open,
    toggle: () => setOpen((v) => !v),
    close: () => setOpen(false),
  };
}
