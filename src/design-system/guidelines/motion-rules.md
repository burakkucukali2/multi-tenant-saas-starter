# Motion Rules

## Durations

| Token | Value | Use |
| ----- | ----- | --- |
| fast | 120ms | Hover, color |
| normal | 200ms | Sidebar, panels |
| moderate | 280ms | Drawers |
| slow | 400ms | Rare emphasis |

## Easing

- **standard** — default transitions
- **emphasized** — enter/exit (modals, sidebars)

## Patterns

- Buttons: subtle `active:translate-y-px`
- Modals: fade + scale (via tailwind animate utilities)
- Skeleton: CSS `skeleton-shimmer` only—no JS

## Avoid

Bounce, parallax, looping decorative animation, neon glow pulses.
