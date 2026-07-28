# Accessibility

## WCAG

Target AA contrast for text on surfaces. Primary interactive elements require visible focus rings (`focus-visible:ring-3 ring-ring/40`).

## Keyboard

All primitives built on Radix retain roving tabindex and escape dismissal. Command palette must trap focus while open.

## Motion

`prefers-reduced-motion: reduce` zeroes duration tokens in `themes/css/base.css`.

## Screen readers

Use semantic HTML in layouts (`nav`, `main`, `header`). Pair icons with visible text or `aria-label` from i18n—never hardcode labels in the design system.

## States

Loading: `aria-busy` on containers. Errors: `aria-invalid` on inputs (styled via `invalidState` in component tokens).
