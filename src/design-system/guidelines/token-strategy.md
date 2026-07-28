# Token Strategy

## Layers

1. **Primitive tokens** (`tokens/`) — palette scales, spacing, radius, motion, typography scales.
2. **Semantic tokens** (`themes/semantic.ts` + CSS variables) — `background.primary`, `text.secondary`, `interactive.hover`.
3. **Component tokens** (`components/`) — CVA class recipes composed from Tailwind utilities mapped to CSS variables.
4. **Patterns** (`patterns/`) — multi-component compositions (KPI cards, data tables, forms).

## Rules

- Never use raw hex/rgb in feature UI.
- Never reference palette step `500` directly in screens—use semantic vars (`bg-background`, `text-muted-foreground`, `border-border`).
- Extend the system in `src/design-system/` first, then expose via `theme.css` and UI primitives.

## Tailwind bridge

`globals.css` maps `--background`, `--primary`, etc. to Tailwind color utilities. Custom layout tokens use utilities such as `w-sidebar`, `h-header`, `max-w-container`.
