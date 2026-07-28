# CVA + Tailwind CSS 4 Patterns Reference

## Design Token Reference

All colors MUST use these CSS custom property tokens. Never hardcode hex/rgb/hsl.

### Core Tokens
```
text-foreground          bg-background
text-muted-foreground    bg-muted
text-primary             bg-primary
text-primary-foreground  bg-primary-foreground (text on primary bg)
text-secondary           bg-secondary
text-secondary-foreground
text-destructive         bg-destructive
text-card-foreground     bg-card
                         bg-input
                         bg-popover
```

### Border & Ring
```
border-border    (default border color)
border-input     (form input border)
border-ring      (focus ring color)
ring-ring        (focus ring)
ring-ring/50     (ring at 50% opacity)
```

### State-based (use with data-* or aria-* selectors)
```
aria-invalid:border-destructive
aria-invalid:ring-destructive/20
aria-expanded:bg-muted
focus-visible:border-ring
focus-visible:ring-3 focus-visible:ring-ring/50
disabled:pointer-events-none disabled:opacity-50
```

### Dark Mode
The project uses `dark:` prefixes — check existing components before adding dark variants.
Common patterns:
```
dark:border-input
dark:bg-input/30
dark:hover:bg-input/50
dark:aria-invalid:border-destructive/50
```

---

## CVA Signature — Exact Pattern from button.tsx

```typescript
import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "@lib/utils";

const thingVariants = cva(
  // 1. Base classes — always applied
  "inline-flex items-center rounded-md text-sm font-medium transition-colors outline-none",
  {
    variants: {
      // 2. Named variant dimensions
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-border bg-background hover:bg-muted",
        ghost: "hover:bg-muted hover:text-foreground",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20",
      },
      size: {
        default: "h-8 px-3 gap-1.5",
        sm: "h-7 px-2.5 text-xs gap-1",
        lg: "h-9 px-4 gap-2",
        icon: "size-8",
      },
    },
    // 3. Default variant values
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

// 4. Props: ComponentProps + VariantProps + any extras
interface ThingProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof thingVariants> {
  asChild?: boolean;
}

function Thing({ className, variant, size, asChild = false, ...props }: ThingProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="thing"
      data-variant={variant}
      className={cn(thingVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Thing, thingVariants };
// ↑ Always export variants separately — other components use them for asChild styling
```

---

## data-slot and data-variant

Every UI primitive gets a `data-slot` attribute with a descriptive kebab-case name.
This enables CSS selector-based targeting in Tailwind:

```typescript
data-slot="button"        // the Button component
data-slot="badge"         // the Badge component
data-slot="card"          // the Card component
data-slot="button-group"  // a ButtonGroup wrapper
```

Usage in Tailwind (target children by slot):
```
in-data-[slot=button-group]:rounded-lg   // when inside a button-group
[&_[data-slot=icon]]:size-4              // target icon slots inside
```

`data-variant` is used for CSS selector-based conditional styling:
```
data-[variant=destructive]:text-red-500
```

---

## cn() Usage

```typescript
import { cn } from "@lib/utils";

// Basic merge
cn("base-class", className)

// Conditional classes
cn(
  "base-class",
  isActive && "bg-primary text-primary-foreground",
  isDisabled && "opacity-50 pointer-events-none",
  className
)

// With CVA
cn(buttonVariants({ variant, size }), className)
```

Never concatenate class strings with template literals — always use `cn()`.

---

## Lucide React Icon Sizing

```typescript
import { Trash2, Plus, Settings } from "lucide-react";

// Always use className for sizing — never width/height props
<Trash2 className="size-4" />        // default
<Plus className="size-3" />          // small (badge, helper text)
<Settings className="size-5" />      // medium (page actions)
<AlertCircle className="size-6" />   // large (empty states)
```

SVGs without explicit size class get `size-4` via CVA base:
```
[&_svg:not([class*='size-'])]:size-4
```

Use `aria-hidden="true"` on decorative icons:
```typescript
<Trash2 className="size-4" aria-hidden="true" />
```

---

## asChild Pattern with Slot.Root

Used when a consumer wants to render a different element while keeping the styles.

```typescript
import { Slot } from "radix-ui";

// Usage with asChild:
<Button asChild>
  <a href="/dashboard">Dashboard</a>
</Button>
// Renders: <a href="/dashboard" class="...button styles...">Dashboard</a>
```

In the component implementation:
```typescript
const Comp = asChild ? Slot.Root : "button";
return <Comp className={cn(buttonVariants(...))} {...props} />;
```

---

## group/ and data-[...] Patterns

For parent-based state propagation:

```typescript
// Parent with group
<div className="group/card hover:shadow-md">
  {/* Child reacts to parent hover */}
  <button className="group-hover/card:text-primary">
    Click me
  </button>
</div>
```

For data-attribute-based styling (used in card.tsx and other complex components):
```typescript
<div data-highlighted={isHighlighted} className="data-[highlighted=true]:border-primary">
  ...
</div>
```

---

## Common Spacing and Sizing Conventions

```
Padding:
  Form inputs: px-3 py-2
  Buttons (default): h-8 px-2.5
  Cards: p-4 or p-6
  Sections: space-y-4 or space-y-6

Text:
  Page title: text-xl font-semibold
  Section header: text-sm font-medium
  Body: text-sm
  Caption/helper: text-xs text-muted-foreground

Border radius:
  Cards: rounded-xl
  Buttons: rounded-lg
  Inputs: rounded-md
  Badges: rounded-full or rounded-md

Gaps in flex:
  Icon + text: gap-1.5 or gap-2
  Button group: gap-2
  Form fields: space-y-4
```
