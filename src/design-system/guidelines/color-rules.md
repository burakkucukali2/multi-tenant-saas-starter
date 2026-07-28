# Color Rules

## Families

`primary`, `secondary`, `accent`, `neutral`, `success`, `warning`, `danger`, `info` — each with steps 50–950 in `tokens/colors.ts`.

## Semantic usage

| Intent | Token |
| ------ | ----- |
| App canvas | `bg-background` |
| Cards / panels | `bg-card` + `ring-border/60` |
| De-emphasized text | `text-muted-foreground` |
| Primary CTA | `bg-primary` |
| Destructive | `text-destructive` / `bg-destructive/10` |
| Success state | `text-success` |

## Dark mode

Handled entirely by `.dark` CSS variable overrides. Components must not branch on theme in TSX.

## Charts

Use `--chart-1` … `--chart-5` only in analytics visualizations.
