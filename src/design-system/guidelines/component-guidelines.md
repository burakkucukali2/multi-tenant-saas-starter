# Component Guidelines

## Variants

Each primitive documents variants, sizes, and states in `src/design-system/components/`. UI files in `src/components/ui/` re-export behavior only—CVA lives in the design system.

## Button

Variants: default, primary, secondary, outline, ghost, destructive, danger, success, link. Sizes: xs–xl + icon sizes.

## Forms

Compose `patterns/forms` with `FormField`, `Input`, `Select`. Errors use `aria-invalid` styling from shared tokens.

## Data tables

Use `DataTable*` primitives + `patterns/data-table` toolbar/pagination classes.

## Empty & loading

`EmptyState` pattern for zero data; `Skeleton` for loading. Never spinners for initial page load of lists—prefer skeleton rows.

## File size

Presentation components stay under 120 lines; split subcomponents when needed.
