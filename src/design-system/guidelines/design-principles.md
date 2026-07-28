# Design Principles

## Premium minimalism

Every surface earns its place. Prefer calm neutrals with a single accent hue (violet-indigo) rather than decorative color blocks.

## Enterprise trust

Hierarchy, contrast, and predictable spacing signal reliability. Avoid playful or neon treatments.

## AI-native integration

Command palettes, contextual chips, and insight panels use the same tokens as the rest of the product—never bolt-on styling.

## Spacious layouts

Default to generous padding and clear section rhythm. Density increases only in the Enterprise theme.

## Layered depth

Use ring + shadow-xs/sm for elevation. Reserve lg/xl shadows for modals and floating panels.

## Reduced cognitive load

One primary action per region. Secondary actions use ghost or outline variants.

## Long-term maintainability

All visual values live under `src/design-system/`. Feature code consumes semantic Tailwind tokens or design-system CVA exports only.
