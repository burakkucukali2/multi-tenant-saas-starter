export const duration = {
  instant: "0ms",
  fast: "120ms",
  normal: "200ms",
  moderate: "280ms",
  slow: "400ms",
} as const;

export const easing = {
  standard: "cubic-bezier(0.4, 0, 0.2, 1)",
  emphasized: "cubic-bezier(0.16, 1, 0.3, 1)",
  decelerate: "cubic-bezier(0, 0, 0.2, 1)",
  accelerate: "cubic-bezier(0.4, 0, 1, 1)",
} as const;

export const transition = {
  colors: `color ${duration.fast} ${easing.standard}, background-color ${duration.fast} ${easing.standard}, border-color ${duration.fast} ${easing.standard}`,
  transform: `transform ${duration.fast} ${easing.emphasized}`,
  opacity: `opacity ${duration.normal} ${easing.standard}`,
  shadow: `box-shadow ${duration.normal} ${easing.standard}`,
  all: `all ${duration.normal} ${easing.standard}`,
} as const;

export const motionInteraction = {
  hoverLift: "hover:-translate-y-px active:translate-y-0",
  press: "active:scale-[0.98]",
  focusRing: "focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:border-ring",
} as const;
