"use client";

interface SidebarOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function SidebarOverlay({ open, onClose }: SidebarOverlayProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-20 bg-black/50 md:hidden"
      onClick={onClose}
      aria-hidden="true"
    />
  );
}
