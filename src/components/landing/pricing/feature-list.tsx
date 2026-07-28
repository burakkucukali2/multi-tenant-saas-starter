import { Check } from "lucide-react";

interface FeatureListProps {
  features: readonly string[];
  highlighted: boolean;
}

export function FeatureList({ features, highlighted }: FeatureListProps) {
  return (
    <ul className="mb-8 flex flex-col gap-2.5">
      {features.map(feature => (
        <li key={feature} className="flex items-center gap-2.5">
          <Check
            className={`size-4 shrink-0 ${highlighted ? "text-background" : "text-foreground"}`}
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className={`text-sm ${highlighted ? "text-background/80" : "text-muted-foreground"}`}>
            {feature}
          </span>
        </li>
      ))}
    </ul>
  );
}
