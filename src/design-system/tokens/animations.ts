export const animations = {
  skeletonShimmer: "skeleton-shimmer 1.35s linear infinite",
  fadeIn: "fade-in 0.2s ease-out forwards",
  slideUp: "slide-up 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards",
  scaleIn: "scale-in 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
} as const;

export const keyframes = {
  skeletonShimmer: {
    from: { transform: "translateX(-115%) skewX(-14deg)" },
    to: { transform: "translateX(215%) skewX(-14deg)" },
  },
  fadeIn: {
    from: { opacity: "0" },
    to: { opacity: "1" },
  },
  slideUp: {
    from: { opacity: "0", transform: "translateY(8px)" },
    to: { opacity: "1", transform: "translateY(0)" },
  },
  scaleIn: {
    from: { opacity: "0", transform: "scale(0.96)" },
    to: { opacity: "1", transform: "scale(1)" },
  },
} as const;
